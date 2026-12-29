-- ============================================================================
-- Migration 006: Private Booking Inquiries, Online Quotations & Line Items
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- Reuses ENUMs from 001_init_core.sql:
--   request_status ('PENDING', 'REVIEWING', 'QUOTED', 'CONVERTED', 'CLOSED')
--   quotation_status ('DRAFT', 'SENT', 'VIEWED', 'ACCEPTED', 'CHANGES_REQUESTED', 'REJECTED', 'EXPIRED')
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Inquiries (Write-Only Public Postbox -> Staff-Only Multi-Agency Inbox)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  reference_code VARCHAR(40) NOT NULL,
  inquiry_type VARCHAR(30) NOT NULL DEFAULT 'CUSTOM_QUOTE'
    CHECK (inquiry_type IN ('CUSTOM_QUOTE', 'GENERAL_CONTACT')),
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(40),
  whatsapp VARCHAR(40),
  country VARCHAR(100),
  hotel_tier VARCHAR(60),
  trip_mode VARCHAR(20) CHECK (trip_mode IS NULL OR trip_mode IN ('package', 'custom')),
  package_title VARCHAR(180),
  route_stops JSONB NOT NULL DEFAULT '[]'::jsonb,
  start_date DATE,
  end_date DATE,
  trip_days SMALLINT CHECK (trip_days IS NULL OR trip_days > 0),
  adults SMALLINT NOT NULL DEFAULT 1 CHECK (adults > 0),
  children SMALLINT NOT NULL DEFAULT 0 CHECK (children >= 0),
  large_bags SMALLINT NOT NULL DEFAULT 0 CHECK (large_bags >= 0),
  medium_bags SMALLINT NOT NULL DEFAULT 0 CHECK (medium_bags >= 0),
  cabin_bags SMALLINT NOT NULL DEFAULT 0 CHECK (cabin_bags >= 0),
  matched_vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  matched_vehicle_label VARCHAR(180),
  message TEXT,
  status request_status NOT NULL DEFAULT 'PENDING',
  staff_notes TEXT,
  source_ip VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_inquiries_agency_ref UNIQUE (agency_id, reference_code),
  CONSTRAINT chk_inquiries_dates CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_inquiries_agency_status_created
  ON inquiries(agency_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_agency_type
  ON inquiries(agency_id, inquiry_type);

DROP TRIGGER IF EXISTS trg_inquiries_updated_at ON inquiries;
CREATE TRIGGER trg_inquiries_updated_at
  BEFORE UPDATE ON inquiries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Quotations (SHA-256 Hashed Secret Token Access — Never Stores Raw Token)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  inquiry_id UUID NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  quote_number VARCHAR(40) NOT NULL,
  token_hash VARCHAR(64) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  discount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
  total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  inclusions JSONB NOT NULL DEFAULT '[]'::jsonb,
  exclusions JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  valid_until TIMESTAMPTZ NOT NULL,
  status quotation_status NOT NULL DEFAULT 'SENT',
  tourist_feedback TEXT,
  viewed_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_quotations_agency_number UNIQUE (agency_id, quote_number)
);

CREATE INDEX IF NOT EXISTS idx_quotations_agency_inquiry
  ON quotations(agency_id, inquiry_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotations_agency_status
  ON quotations(agency_id, status);

DROP TRIGGER IF EXISTS trg_quotations_updated_at ON quotations;
CREATE TRIGGER trg_quotations_updated_at
  BEFORE UPDATE ON quotations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Quotation Line Items
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quotation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
  sort_order SMALLINT NOT NULL DEFAULT 1,
  title VARCHAR(180) NOT NULL,
  description TEXT,
  quantity SMALLINT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  line_total NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (line_total >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quotation_items_quote_order
  ON quotation_items(quotation_id, sort_order ASC);
