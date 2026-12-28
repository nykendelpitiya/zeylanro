-- ============================================================================
-- Migration 005: Vehicle Fleet, Maintenance Blocks, Drivers & Tour Guides
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- Reuses ENUMs from 001_init_core.sql:
--   vehicle_status ('AVAILABLE', 'MAINTENANCE', 'INACTIVE')
--   vehicle_ownership ('AGENCY_OWNED', 'PARTNER')
--   staff_resource_status ('ACTIVE', 'ON_LEAVE', 'INACTIVE')
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Vehicles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  registration_number VARCHAR(40) NOT NULL,
  name VARCHAR(140) NOT NULL,
  make VARCHAR(80) NOT NULL,
  model VARCHAR(100) NOT NULL,
  category VARCHAR(60) NOT NULL,
  ideal_for VARCHAR(80),
  ownership_type vehicle_ownership NOT NULL DEFAULT 'AGENCY_OWNED',
  passenger_capacity INT NOT NULL CHECK (passenger_capacity > 0),
  large_luggage_cap INT NOT NULL DEFAULT 0 CHECK (large_luggage_cap >= 0),
  medium_luggage_cap INT NOT NULL DEFAULT 0 CHECK (medium_luggage_cap >= 0),
  cabin_luggage_cap INT NOT NULL DEFAULT 0 CHECK (cabin_luggage_cap >= 0),
  facilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  status vehicle_status NOT NULL DEFAULT 'AVAILABLE',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_vehicles_agency_reg UNIQUE (agency_id, registration_number)
);

CREATE INDEX IF NOT EXISTS idx_vehicles_agency_status ON vehicles(agency_id, status);
CREATE INDEX IF NOT EXISTS idx_vehicles_agency_category ON vehicles(agency_id, category);

DROP TRIGGER IF EXISTS trg_vehicles_updated_at ON vehicles;
CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON vehicles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Vehicle Maintenance Blocks (Prevents Double-Booking During Service)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vehicle_maintenance_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT NOT NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_maintenance_dates CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_maintenance_blocks_vehicle_dates
  ON vehicle_maintenance_blocks(vehicle_id, start_date, end_date);

-- ----------------------------------------------------------------------------
-- 3. Drivers
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  license_number VARCHAR(60) NOT NULL,
  license_expiry_date DATE NOT NULL,
  experience_years INT NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  notes TEXT,
  status staff_resource_status NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_drivers_agency_license UNIQUE (agency_id, license_number)
);

CREATE INDEX IF NOT EXISTS idx_drivers_agency_status ON drivers(agency_id, status);
CREATE INDEX IF NOT EXISTS idx_drivers_agency_license_expiry ON drivers(agency_id, license_expiry_date);

DROP TRIGGER IF EXISTS trg_drivers_updated_at ON drivers;
CREATE TRIGGER trg_drivers_updated_at
  BEFORE UPDATE ON drivers
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Tour Guides
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tour_guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  license_number VARCHAR(60),
  languages JSONB NOT NULL DEFAULT '[]'::jsonb,
  qualifications TEXT,
  experience_years INT NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  status staff_resource_status NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tour_guides_agency_status ON tour_guides(agency_id, status);

DROP TRIGGER IF EXISTS trg_tour_guides_updated_at ON tour_guides;
CREATE TRIGGER trg_tour_guides_updated_at
  BEFORE UPDATE ON tour_guides
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
