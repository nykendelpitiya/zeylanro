import type {
  AgencySettingsDto,
  AuditLogItemDto,
  AuditLogsResponseDto,
  StaffUserDto,
  SupportedCurrency,
  UpdateAgencySettingsInput,
  UpdateStaffUserInput,
  UserRole,
} from '@zeylanro/shared';
import { query, withTransaction } from '../../config/db';
import { AppError } from '../../middlewares/error.middleware';

interface StaffUserRow {
  id: string;
  agency_id: string;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  last_login_at: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface AgencyRow {
  id: string;
  name: string;
  slug: string;
  contact_email: string;
  whatsapp_number: string | null;
  default_currency: string;
  is_active: boolean;
  updated_at: Date | string;
}

interface AuditLogRow {
  id: string;
  agency_id: string;
  actor_user_id: string | null;
  actor_name: string | null;
  actor_email: string | null;
  actor_role: UserRole | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: Date | string;
  total_count?: string | number;
}

function toIso(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : new Date(val).toISOString();
}

function mapStaffRow(row: StaffUserRow): StaffUserDto {
  return {
    id: row.id,
    agencyId: row.agency_id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    isActive: Boolean(row.is_active),
    lastLoginAt: row.last_login_at ? toIso(row.last_login_at) : null,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

function mapAgencyRow(row: AgencyRow): AgencySettingsDto {
  const allowed: SupportedCurrency[] = ['USD', 'LKR', 'EUR', 'GBP'];
  const cur = allowed.includes(row.default_currency as SupportedCurrency)
    ? (row.default_currency as SupportedCurrency)
    : 'USD';

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    contactEmail: row.contact_email,
    whatsappNumber: row.whatsapp_number,
    defaultCurrency: cur,
    isActive: Boolean(row.is_active),
    updatedAt: toIso(row.updated_at),
  };
}

// ============================================================================
// 1. Staff Users Management (Strict Tenant Isolation + Lockout Prevention)
// ============================================================================

export async function findAgencyStaffUsers(agencyId: string): Promise<StaffUserDto[]> {
  const res = await query<StaffUserRow>(
    `SELECT id, agency_id, full_name, email, role, is_active, last_login_at, created_at, updated_at
     FROM users
     WHERE agency_id = $1
     ORDER BY
       CASE role
         WHEN 'SUPER_ADMIN'::user_role THEN 1
         WHEN 'AGENCY_ADMIN'::user_role THEN 2
         WHEN 'MANAGER'::user_role THEN 3
         ELSE 4
       END,
       created_at ASC`,
    [agencyId]
  );
  return res.rows.map(mapStaffRow);
}

export async function findAgencyStaffUserById(
  agencyId: string,
  userId: string
): Promise<StaffUserDto | null> {
  const res = await query<StaffUserRow>(
    `SELECT id, agency_id, full_name, email, role, is_active, last_login_at, created_at, updated_at
     FROM users
     WHERE id = $1 AND agency_id = $2`,
    [userId, agencyId]
  );
  return res.rows[0] ? mapStaffRow(res.rows[0]) : null;
}

export async function createStaffUserTransaction(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}): Promise<StaffUserDto> {
  try {
    const row = await withTransaction(async (client) => {
      const res = await client.query<StaffUserRow>(
        `INSERT INTO users (agency_id, full_name, email, password_hash, role, is_active)
         VALUES ($1, $2, $3, $4, $5::user_role, TRUE)
         RETURNING id, agency_id, full_name, email, role, is_active, last_login_at, created_at, updated_at`,
        [
          params.agencyId,
          params.fullName.trim(),
          params.email.trim().toLowerCase(),
          params.passwordHash,
          params.role,
        ]
      );

      const created = res.rows[0]!;

      // Never store password or password_hash in audit_logs
      await client.query(
        `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
         VALUES ($1, $2, 'STAFF_USER_CREATED', 'user', $3, $4::jsonb, $5)`,
        [
          params.agencyId,
          params.actorUserId,
          created.id,
          JSON.stringify({
            target_email: created.email,
            after: {
              fullName: created.full_name,
              role: created.role,
              isActive: created.is_active,
            },
          }),
          params.ipAddress,
        ]
      );

      return created;
    });

    return mapStaffRow(row);
  } catch (err) {
    const pgErr = err as { code?: string; constraint?: string } | null;
    if (pgErr?.code === '23505') {
      throw new AppError(
        'An account with this email address already exists.',
        409,
        'EMAIL_ALREADY_EXISTS'
      );
    }
    throw err;
  }
}

export async function updateStaffUserTransaction(params: {
  agencyId: string;
  actorUserId: string;
  actorRole: UserRole;
  ipAddress: string | null;
  targetUserId: string;
  input: UpdateStaffUserInput;
}): Promise<StaffUserDto> {
  const updated = await withTransaction(async (client) => {
    const existingRes = await client.query<StaffUserRow>(
      `SELECT id, agency_id, full_name, email, role, is_active, last_login_at, created_at, updated_at
       FROM users
       WHERE id = $1 AND agency_id = $2
       FOR UPDATE`,
      [params.targetUserId, params.agencyId]
    );

    const existing = existingRes.rows[0];
    if (!existing) {
      throw new AppError('Staff account not found for your agency.', 404, 'USER_NOT_FOUND');
    }

    // Anti-privilege escalation: AGENCY_ADMIN cannot modify SUPER_ADMIN accounts
    if (params.actorRole !== 'SUPER_ADMIN' && existing.role === 'SUPER_ADMIN') {
      throw new AppError(
        'Only a Super Admin can modify a Super Admin account.',
        403,
        'PRIVILEGE_ESCALATION_BLOCKED'
      );
    }

    const nextRole = params.input.role ?? existing.role;
    const nextIsActive = params.input.isActive ?? existing.is_active;

    // Minimum One Active Admin Rule:
    // Before deactivating or downgrading an active AGENCY_ADMIN, ensure another active AGENCY_ADMIN exists.
    const isLosingAgencyAdmin =
      existing.role === 'AGENCY_ADMIN' &&
      existing.is_active &&
      (nextRole !== 'AGENCY_ADMIN' || !nextIsActive);

    if (isLosingAgencyAdmin) {
      const countRes = await client.query<{ cnt: string | number }>(
        `SELECT COUNT(*)::int AS cnt
         FROM users
         WHERE agency_id = $1
           AND role = 'AGENCY_ADMIN'::user_role
           AND is_active = TRUE`,
        [params.agencyId]
      );
      const activeAgencyAdmins = Number(countRes.rows[0]?.cnt ?? 0);
      if (activeAgencyAdmins <= 1) {
        throw new AppError(
          'Cannot deactivate or downgrade the last active Agency Admin. Assign another active Agency Admin first.',
          400,
          'LAST_ACTIVE_ADMIN_REQUIRED'
        );
      }
    }

    const nextFullName = params.input.fullName?.trim() || existing.full_name;

    const updateRes = await client.query<StaffUserRow>(
      `UPDATE users
       SET full_name = $3,
           role = $4::user_role,
           is_active = $5,
           updated_at = NOW()
       WHERE id = $1 AND agency_id = $2
       RETURNING id, agency_id, full_name, email, role, is_active, last_login_at, created_at, updated_at`,
      [params.targetUserId, params.agencyId, nextFullName, nextRole, nextIsActive]
    );

    const saved = updateRes.rows[0]!;

    // Structured before/after diff in immutable audit_logs (zero secrets)
    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'STAFF_USER_UPDATED', 'user', $3, $4::jsonb, $5)`,
      [
        params.agencyId,
        params.actorUserId,
        saved.id,
        JSON.stringify({
          target_email: saved.email,
          before: {
            fullName: existing.full_name,
            role: existing.role,
            isActive: existing.is_active,
          },
          after: {
            fullName: saved.full_name,
            role: saved.role,
            isActive: saved.is_active,
          },
        }),
        params.ipAddress,
      ]
    );

    return saved;
  });

  return mapStaffRow(updated);
}

// ============================================================================
// 2. Agency Settings (Scoped strictly to session agency_id)
// ============================================================================

export async function findAgencySettings(agencyId: string): Promise<AgencySettingsDto> {
  const res = await query<AgencyRow>(
    `SELECT id, name, slug, contact_email, whatsapp_number, default_currency, is_active, updated_at
     FROM agencies
     WHERE id = $1`,
    [agencyId]
  );
  if (!res.rows[0]) {
    throw new AppError('Agency profile not found.', 404, 'AGENCY_NOT_FOUND');
  }
  return mapAgencyRow(res.rows[0]);
}

export async function updateAgencySettingsTransaction(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  input: UpdateAgencySettingsInput;
}): Promise<AgencySettingsDto> {
  const updated = await withTransaction(async (client) => {
    const beforeRes = await client.query<AgencyRow>(
      `SELECT id, name, slug, contact_email, whatsapp_number, default_currency, is_active, updated_at
       FROM agencies
       WHERE id = $1
       FOR UPDATE`,
      [params.agencyId]
    );
    const before = beforeRes.rows[0];
    if (!before) {
      throw new AppError('Agency profile not found.', 404, 'AGENCY_NOT_FOUND');
    }

    const res = await client.query<AgencyRow>(
      `UPDATE agencies
       SET name = $2,
           contact_email = $3,
           whatsapp_number = $4,
           default_currency = $5,
           updated_at = NOW()
       WHERE id = $1
       RETURNING id, name, slug, contact_email, whatsapp_number, default_currency, is_active, updated_at`,
      [
        params.agencyId,
        params.input.name.trim(),
        params.input.contactEmail.trim().toLowerCase(),
        params.input.whatsappNumber || null,
        params.input.defaultCurrency,
      ]
    );

    const saved = res.rows[0]!;

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'AGENCY_SETTINGS_UPDATED', 'agency', $3, $4::jsonb, $5)`,
      [
        params.agencyId,
        params.actorUserId,
        params.agencyId,
        JSON.stringify({
          before: {
            name: before.name,
            contactEmail: before.contact_email,
            whatsappNumber: before.whatsapp_number,
            defaultCurrency: before.default_currency,
          },
          after: {
            name: saved.name,
            contactEmail: saved.contact_email,
            whatsappNumber: saved.whatsapp_number,
            defaultCurrency: saved.default_currency,
          },
        }),
        params.ipAddress,
      ]
    );

    return saved;
  });

  return mapAgencyRow(updated);
}

// ============================================================================
// 3. Immutable Audit Logs (Append-Only Read, Dynamic Parameterized Filters)
// ============================================================================

export async function findAuditLogs(
  agencyId: string,
  filters: {
    action?: string;
    entityType?: string;
    actorUserId?: string;
    startDate?: string;
    endDate?: string;
    limit: number;
    offset: number;
  }
): Promise<AuditLogsResponseDto> {
  const params: unknown[] = [agencyId];
  const where: string[] = ['al.agency_id = $1'];

  if (filters.action && filters.action !== 'ALL') {
    params.push(filters.action);
    where.push(`al.action = $${params.length}`);
  }
  if (filters.entityType && filters.entityType !== 'ALL') {
    params.push(filters.entityType);
    where.push(`al.entity_type = $${params.length}`);
  }
  if (filters.actorUserId) {
    params.push(filters.actorUserId);
    where.push(`al.actor_user_id = $${params.length}::uuid`);
  }
  if (filters.startDate) {
    params.push(filters.startDate);
    where.push(`al.created_at >= $${params.length}::date`);
  }
  if (filters.endDate) {
    params.push(filters.endDate);
    where.push(`al.created_at < ($${params.length}::date + INTERVAL '1 day')`);
  }

  params.push(filters.limit, filters.offset);
  const limitIdx = params.length - 1;
  const offsetIdx = params.length;

  const [logsRes, facetsRes] = await Promise.all([
    query<AuditLogRow>(
      `SELECT
         al.id,
         al.agency_id,
         al.actor_user_id,
         u.full_name AS actor_name,
         u.email AS actor_email,
         u.role AS actor_role,
         al.action,
         al.entity_type,
         al.entity_id,
         al.metadata,
         al.ip_address,
         al.created_at,
         COUNT(*) OVER() AS total_count
       FROM audit_logs al
       LEFT JOIN users u ON u.id = al.actor_user_id
       WHERE ${where.join(' AND ')}
       ORDER BY al.created_at DESC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      params
    ),
    query<{ actions: string[] | null; entities: string[] | null }>(
      `SELECT
         ARRAY(SELECT DISTINCT action FROM audit_logs WHERE agency_id = $1 ORDER BY action) AS actions,
         ARRAY(SELECT DISTINCT entity_type FROM audit_logs WHERE agency_id = $1 ORDER BY entity_type) AS entities`,
      [agencyId]
    ),
  ]);

  const total = logsRes.rows.length > 0 ? Number(logsRes.rows[0]!.total_count ?? 0) : 0;

  const items: AuditLogItemDto[] = logsRes.rows.map((r) => ({
    id: r.id,
    agencyId: r.agency_id,
    actorUserId: r.actor_user_id,
    actorName: r.actor_name,
    actorEmail: r.actor_email,
    actorRole: r.actor_role,
    action: r.action,
    entityType: r.entity_type,
    entityId: r.entity_id,
    metadata: r.metadata && typeof r.metadata === 'object' ? r.metadata : {},
    ipAddress: r.ip_address,
    createdAt: toIso(r.created_at),
  }));

  return {
    items,
    total,
    limit: filters.limit,
    offset: filters.offset,
    availableActions: facetsRes.rows[0]?.actions ?? [],
    availableEntityTypes: facetsRes.rows[0]?.entities ?? [],
  };
}
