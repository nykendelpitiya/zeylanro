-- ============================================================================
-- Migration 003: Destinations, Predefined Drive Routes & Tour Packages CMS
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Destinations (Sri Lanka Locations & Regional Guides)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS destinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE RESTRICT,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  region VARCHAR(100) NOT NULL,
  drive_from_colombo VARCHAR(100),
  best_season VARCHAR(100),
  ideal_stay VARCHAR(80),
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  attractions JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT,
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_destinations_agency_slug UNIQUE (agency_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_destinations_agency_published
  ON destinations(agency_id, is_published, is_featured);
CREATE INDEX IF NOT EXISTS idx_destinations_category
  ON destinations(category);

DROP TRIGGER IF EXISTS trg_destinations_updated_at ON destinations;
CREATE TRIGGER trg_destinations_updated_at
  BEFORE UPDATE ON destinations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Destination Routes (Predefined Drive Times & Distances Between Stops)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS destination_routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE RESTRICT,
  origin_destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  target_destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  distance_km NUMERIC(6, 1) NOT NULL CHECK (distance_km > 0),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_destination_routes_distinct CHECK (origin_destination_id <> target_destination_id),
  CONSTRAINT uq_destination_routes_pair UNIQUE (agency_id, origin_destination_id, target_destination_id)
);

CREATE INDEX IF NOT EXISTS idx_destination_routes_origin
  ON destination_routes(agency_id, origin_destination_id);
CREATE INDEX IF NOT EXISTS idx_destination_routes_target
  ON destination_routes(agency_id, target_destination_id);

DROP TRIGGER IF EXISTS trg_destination_routes_updated_at ON destination_routes;
CREATE TRIGGER trg_destination_routes_updated_at
  BEFORE UPDATE ON destination_routes
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Tour Packages (Curated Multi-Day Sri Lanka Itineraries)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tour_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_id UUID NOT NULL REFERENCES agencies(id) ON DELETE RESTRICT,
  title VARCHAR(180) NOT NULL,
  slug VARCHAR(190) NOT NULL,
  category VARCHAR(80) NOT NULL,
  duration_days SMALLINT NOT NULL CHECK (duration_days > 0),
  duration_nights SMALLINT NOT NULL CHECK (duration_nights >= 0),
  starting_price NUMERIC(10, 2) NOT NULL CHECK (starting_price >= 0),
  original_price NUMERIC(10, 2) CHECK (original_price IS NULL OR original_price >= starting_price),
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  inclusions JSONB NOT NULL DEFAULT '[]'::jsonb,
  exclusions JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image_url TEXT,
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_tour_packages_agency_slug UNIQUE (agency_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_tour_packages_agency_published
  ON tour_packages(agency_id, is_published, is_featured);
CREATE INDEX IF NOT EXISTS idx_tour_packages_category
  ON tour_packages(category);
CREATE INDEX IF NOT EXISTS idx_tour_packages_duration
  ON tour_packages(duration_days);

DROP TRIGGER IF EXISTS trg_tour_packages_updated_at ON tour_packages;
CREATE TRIGGER trg_tour_packages_updated_at
  BEFORE UPDATE ON tour_packages
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Tour Package Destinations (Ordered Day-by-Day Itinerary Stops)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tour_package_destinations (
  package_id UUID NOT NULL REFERENCES tour_packages(id) ON DELETE CASCADE,
  destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE RESTRICT,
  day_number SMALLINT NOT NULL CHECK (day_number > 0),
  stop_order SMALLINT NOT NULL CHECK (stop_order > 0),
  notes TEXT,
  PRIMARY KEY (package_id, destination_id, day_number)
);

CREATE INDEX IF NOT EXISTS idx_tour_pkg_dest_order
  ON tour_package_destinations(package_id, day_number, stop_order);
CREATE INDEX IF NOT EXISTS idx_tour_pkg_dest_destination
  ON tour_package_destinations(destination_id);
