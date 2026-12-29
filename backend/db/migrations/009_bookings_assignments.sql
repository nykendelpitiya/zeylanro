-- ============================================================================
-- Migration 009: Confirmed Bookings & Conflict-Free Resource Allocation
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- Reuses ENUM from 001_init_core.sql:
--   booking_status ('PENDING', 'REVIEWING', 'QUOTATION_SENT', 'CHANGES_REQUESTED',
--                   'ACCEPTED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')
-- ============================================================================

-- Required for GiST exclusion constraints on UUID + daterange
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- ----------------------------------------------------------------------------
-- 1. Bookings (Confirmed Tours Converted from Accepted Quotations)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  inquiry_id UUID REFERENCES inquiries(id) ON DELETE SET NULL,
  quotation_id UUID UNIQUE REFERENCES quotations(id) ON DELETE SET NULL,
  booking_reference VARCHAR(40) NOT NULL,
  customer_name VARCHAR(150) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_whatsapp VARCHAR(40),
  customer_country VARCHAR(100),
  tour_title VARCHAR(200) NOT NULL,
  route_stops JSONB NOT NULL DEFAULT '[]'::jsonb,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  adults SMALLINT NOT NULL DEFAULT 1 CHECK (adults > 0),
  children SMALLINT NOT NULL DEFAULT 0 CHECK (children >= 0),
  large_bags SMALLINT NOT NULL DEFAULT 0 CHECK (large_bags >= 0),
  medium_bags SMALLINT NOT NULL DEFAULT 0 CHECK (medium_bags >= 0),
  cabin_bags SMALLINT NOT NULL DEFAULT 0 CHECK (cabin_bags >= 0),
  agreed_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (agreed_amount >= 0),
  currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  status booking_status NOT NULL DEFAULT 'CONFIRMED',
  assigned_staff_id UUID REFERENCES users(id) ON DELETE SET NULL,
  operational_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_bookings_agency_ref UNIQUE (agency_id, booking_reference),
  CONSTRAINT chk_bookings_dates CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_bookings_agency_status_dates
  ON bookings(agency_id, status, start_date ASC);

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Booking Resource Assignments (DB-Level Overlap Exclusion via btree_gist)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS booking_resource_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE RESTRICT,
  driver_id UUID REFERENCES drivers(id) ON DELETE RESTRICT,
  guide_id UUID REFERENCES tour_guides(id) ON DELETE RESTRICT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_assignment_dates CHECK (end_date >= start_date),
  CONSTRAINT excl_booking_vehicle_overlap EXCLUDE USING gist (
    vehicle_id WITH =,
    daterange(start_date, end_date, '[]') WITH &&
  ) WHERE (is_active = TRUE AND vehicle_id IS NOT NULL),
  CONSTRAINT excl_booking_driver_overlap EXCLUDE USING gist (
    driver_id WITH =,
    daterange(start_date, end_date, '[]') WITH &&
  ) WHERE (is_active = TRUE AND driver_id IS NOT NULL),
  CONSTRAINT excl_booking_guide_overlap EXCLUDE USING gist (
    guide_id WITH =,
    daterange(start_date, end_date, '[]') WITH &&
  ) WHERE (is_active = TRUE AND guide_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_assignments_agency_active_dates
  ON booking_resource_assignments(agency_id, is_active, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_assignments_booking
  ON booking_resource_assignments(booking_id);

DROP TRIGGER IF EXISTS trg_assignments_updated_at ON booking_resource_assignments;
CREATE TRIGGER trg_assignments_updated_at
  BEFORE UPDATE ON booking_resource_assignments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
