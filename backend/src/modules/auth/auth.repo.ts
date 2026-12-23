import type { AuthUserProfile, UserRole } from '@zeylanro/shared';
import { query, withTransaction } from '../../config/db';

interface UserWithAgencyRow {
  id: string;
  agency_id: string;
  full_name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
  last_login_at: string | null;
  agency_name: string;
  agency_slug: string;
  agency_default_currency: string;
  agency_is_active: boolean;
}

export interface AuthUserRecord {
  profile: AuthUserProfile;
  passwordHash: string;
  isActive: boolean;
  agencyIsActive: boolean;
}

function mapUserRowToProfile(row: UserWithAgencyRow): AuthUserProfile {
  return {
    id: row.id,
    agencyId: row.agency_id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    lastLoginAt: row.last_login_at,
    agency: {
      id: row.agency_id,
      name: row.agency_name,
      slug: row.agency_slug,
      defaultCurrency: row.agency_default_currency,
    },
  };
}

/**
 * Manual SQL: Look up staff user by email joined with agency metadata.
 */
export async function findUserWithAgencyByEmail(
  email: string
): Promise<AuthUserRecord | null> {
  const result = await query<UserWithAgencyRow>(
    `
    SELECT
      u.id,
      u.agency_id,
      u.full_name,
      u.email,
      u.password_hash,
      u.role,
      u.is_active,
      u.last_login_at::text AS last_login_at,
      a.name AS agency_name,
      a.slug AS agency_slug,
      a.default_currency AS agency_default_currency,
      a.is_active AS agency_is_active
    FROM users u
    INNER JOIN agencies a ON a.id = u.agency_id
    WHERE LOWER(u.email) = LOWER($1)
    LIMIT 1
    `,
    [email]
  );

  const row = result.rows[0];
  if (!row) return null;

  return {
    profile: mapUserRowToProfile(row),
    passwordHash: row.password_hash,
    isActive: row.is_active,
    agencyIsActive: row.agency_is_active,
  };
}

/**
 * Manual SQL: Look up an active staff user + active agency by user UUID.
 */
export async function findActiveUserWithAgencyById(
  userId: string
): Promise<AuthUserProfile | null> {
  const result = await query<UserWithAgencyRow>(
    `
    SELECT
      u.id,
      u.agency_id,
      u.full_name,
      u.email,
      u.password_hash,
      u.role,
      u.is_active,
      u.last_login_at::text AS last_login_at,
      a.name AS agency_name,
      a.slug AS agency_slug,
      a.default_currency AS agency_default_currency,
      a.is_active AS agency_is_active
    FROM users u
    INNER JOIN agencies a ON a.id = u.agency_id
    WHERE u.id = $1
      AND u.is_active = TRUE
      AND a.is_active = TRUE
    LIMIT 1
    `,
    [userId]
  );

  const row = result.rows[0];
  return row ? mapUserRowToProfile(row) : null;
}

/**
 * Manual SQL: Update staff user's last_login_at timestamp.
 */
export async function updateLastLoginAt(userId: string): Promise<string | null> {
  const result = await query<{ last_login_at: string }>(
    `
    UPDATE users
    SET last_login_at = NOW()
    WHERE id = $1
    RETURNING last_login_at::text AS last_login_at
    `,
    [userId]
  );

  return result.rows[0]?.last_login_at ?? null;
}

/**
 * Manual SQL: Replace any prior unused reset tokens for the user and store a new hashed token.
 */
export async function createPasswordResetToken(
  userId: string,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  await withTransaction(async (client) => {
    await client.query(
      `
      UPDATE password_reset_tokens
      SET used_at = NOW()
      WHERE user_id = $1
        AND used_at IS NULL
      `,
      [userId]
    );

    await client.query(
      `
      INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
      VALUES ($1, $2, $3)
      `,
      [userId, tokenHash, expiresAt.toISOString()]
    );
  });
}

interface ValidResetTokenRow {
  token_id: string;
  user_id: string;
  agency_id: string;
}

/**
 * Manual SQL: Atomically verify a reset token, update the user's password hash,
 * and mark the token as used inside a single PostgreSQL transaction.
 */
export async function consumeResetTokenAndUpdatePassword(
  tokenHash: string,
  newPasswordHash: string
): Promise<{ userId: string; agencyId: string } | null> {
  return withTransaction(async (client) => {
    const tokenResult = await client.query<ValidResetTokenRow>(
      `
      SELECT
        prt.id AS token_id,
        prt.user_id,
        u.agency_id
      FROM password_reset_tokens prt
      INNER JOIN users u ON u.id = prt.user_id
      WHERE prt.token_hash = $1
        AND prt.used_at IS NULL
        AND prt.expires_at > NOW()
        AND u.is_active = TRUE
      FOR UPDATE OF prt
      `,
      [tokenHash]
    );

    const row = tokenResult.rows[0];
    if (!row) return null;

    await client.query(
      `
      UPDATE users
      SET password_hash = $1
      WHERE id = $2
      `,
      [newPasswordHash, row.user_id]
    );

    await client.query(
      `
      UPDATE password_reset_tokens
      SET used_at = NOW()
      WHERE id = $1
      `,
      [row.token_id]
    );

    return {
      userId: row.user_id,
      agencyId: row.agency_id,
    };
  });
}

/**
 * Manual SQL: Record security/authentication events in audit_logs.
 */
export async function recordAuthAuditLog(params: {
  agencyId: string;
  actorUserId: string;
  action: 'AUTH_LOGIN' | 'AUTH_LOGOUT' | 'AUTH_PASSWORD_RESET_REQUESTED' | 'AUTH_PASSWORD_RESET';
  ipAddress: string | null;
}): Promise<void> {
  await query(
    `
    INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, ip_address)
    VALUES ($1, $2, $3, 'USER', $2, $4)
    `,
    [params.agencyId, params.actorUserId, params.action, params.ipAddress]
  );
}
