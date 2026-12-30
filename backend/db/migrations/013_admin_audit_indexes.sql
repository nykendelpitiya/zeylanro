-- ============================================================================
-- Migration 013: Composite Audit Log Indexes & Staff Governance Optimization
-- ZEYLANRO Travel & Tour Management Platform (PostgreSQL Manual SQL)
-- ============================================================================

-- Composite indexes for fast filtered & paginated Audit Logs queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_agency_created
  ON audit_logs (agency_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_agency_action
  ON audit_logs (agency_id, action, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_agency_entity
  ON audit_logs (agency_id, entity_type, created_at DESC);

-- Composite index for staff directory & minimum-active-admin guard queries
CREATE INDEX IF NOT EXISTS idx_users_agency_role_active
  ON users (agency_id, role, is_active);
