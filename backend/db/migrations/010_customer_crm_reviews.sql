-- ============================================================================
-- Migration 010: Customer CRM & Public Testimonials Moderation
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- Reuses ENUMs from 001_init_core.sql:
--   traveler_type ('LOCAL_RESIDENT', 'FOREIGN_NATIONAL')
--   review_status ('PENDING', 'APPROVED', 'HIDDEN')
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Customers Table (Deduplicated per agency by LOWER(email))
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  whatsapp_number VARCHAR(40),
  country VARCHAR(100),
  traveler_type traveler_type NOT NULL DEFAULT 'FOREIGN_NATIONAL',
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Database-level case-insensitive email uniqueness per agency
CREATE UNIQUE INDEX IF NOT EXISTS uq_customers_agency_lower_email
  ON customers (agency_id, LOWER(email));

CREATE INDEX IF NOT EXISTS idx_customers_agency_created
  ON customers (agency_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_customers_updated_at ON customers;
CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Link Existing Inquiries & Bookings to Customers + Backfill
-- ----------------------------------------------------------------------------
ALTER TABLE inquiries
  ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES customers(id) ON DELETE SET NULL;

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES customers(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_inquiries_customer_id ON inquiries (customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON bookings (customer_id);

-- Backfill unique customers from existing inquiries
INSERT INTO customers (agency_id, full_name, email, whatsapp_number, country, created_at)
SELECT DISTINCT ON (agency_id, LOWER(TRIM(email)))
  agency_id,
  full_name,
  LOWER(TRIM(email)),
  whatsapp,
  country,
  created_at
FROM inquiries
WHERE email IS NOT NULL AND TRIM(email) <> ''
ORDER BY agency_id, LOWER(TRIM(email)), created_at DESC
ON CONFLICT (agency_id, LOWER(email)) DO NOTHING;

-- Backfill any additional unique customers from bookings
INSERT INTO customers (agency_id, full_name, email, whatsapp_number, country, created_at)
SELECT DISTINCT ON (agency_id, LOWER(TRIM(customer_email)))
  agency_id,
  customer_name,
  LOWER(TRIM(customer_email)),
  customer_whatsapp,
  customer_country,
  created_at
FROM bookings
WHERE customer_email IS NOT NULL AND TRIM(customer_email) <> ''
ORDER BY agency_id, LOWER(TRIM(customer_email)), created_at DESC
ON CONFLICT (agency_id, LOWER(email)) DO NOTHING;

-- Link existing inquiries & bookings to their matching customer record
UPDATE inquiries i
SET customer_id = c.id
FROM customers c
WHERE i.customer_id IS NULL
  AND i.agency_id = c.agency_id
  AND LOWER(TRIM(i.email)) = LOWER(c.email);

UPDATE bookings b
SET customer_id = c.id
FROM customers c
WHERE b.customer_id IS NULL
  AND b.agency_id = c.agency_id
  AND LOWER(TRIM(b.customer_email)) = LOWER(c.email);

-- ----------------------------------------------------------------------------
-- 3. Customer Reviews / Public Testimonials (Forced PENDING on Public Insert)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customer_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  booking_reference_input VARCHAR(40),
  reviewer_name VARCHAR(120) NOT NULL,
  country VARCHAR(100),
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL CHECK (char_length(comment) <= 500),
  status review_status NOT NULL DEFAULT 'PENDING',
  moderated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  moderated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customer_reviews_agency_status_created
  ON customer_reviews (agency_id, status, created_at DESC);

DROP TRIGGER IF EXISTS trg_customer_reviews_updated_at ON customer_reviews;
CREATE TRIGGER trg_customer_reviews_updated_at
  BEFORE UPDATE ON customer_reviews
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
