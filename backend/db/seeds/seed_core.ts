import path from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import type { UserRole } from '@zeylanro/shared';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('Error: DATABASE_URL is not set in backend/.env');
  process.exit(1);
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

interface SeedAccountConfig {
  role: UserRole;
  nameEnv: string;
  emailEnv: string;
  passwordEnv: string;
  required: boolean;
}

const SEED_ACCOUNTS: readonly SeedAccountConfig[] = [
  {
    role: 'SUPER_ADMIN',
    nameEnv: 'SEED_ADMIN_NAME',
    emailEnv: 'SEED_ADMIN_EMAIL',
    passwordEnv: 'SEED_ADMIN_PASSWORD',
    required: true,
  },
  {
    role: 'AGENCY_ADMIN',
    nameEnv: 'SEED_AGENCY_ADMIN_NAME',
    emailEnv: 'SEED_AGENCY_ADMIN_EMAIL',
    passwordEnv: 'SEED_AGENCY_ADMIN_PASSWORD',
    required: false,
  },
  {
    role: 'MANAGER',
    nameEnv: 'SEED_MANAGER_NAME',
    emailEnv: 'SEED_MANAGER_EMAIL',
    passwordEnv: 'SEED_MANAGER_PASSWORD',
    required: false,
  },
  {
    role: 'STAFF',
    nameEnv: 'SEED_STAFF_NAME',
    emailEnv: 'SEED_STAFF_EMAIL',
    passwordEnv: 'SEED_STAFF_PASSWORD',
    required: false,
  },
];

async function seedCore(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Seed default travel agency
    const agencyResult = await client.query<{ id: string }>(
      `
      INSERT INTO agencies (name, slug, contact_email, whatsapp_number, address, default_currency)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
      `,
      [
        'ZEYLANRO Travels',
        'zeylanro-travels',
        'hello@zeylanro.com',
        '+94742056697',
        'Colombo, Sri Lanka',
        'USD',
      ]
    );

    const agency = agencyResult.rows[0];
    if (!agency) {
      throw new Error('Failed to create or retrieve default agency');
    }

    // 2. Seed role accounts strictly from backend/.env (zero hardcoded credentials)
    const seededSummary: string[] = [];

    for (const account of SEED_ACCOUNTS) {
      const fullName = process.env[account.nameEnv]?.trim();
      const email = process.env[account.emailEnv]?.trim().toLowerCase();
      const password = process.env[account.passwordEnv];

      if (!fullName || !email || !password) {
        if (account.required) {
          throw new Error(
            `${account.nameEnv}, ${account.emailEnv}, and ${account.passwordEnv} must be set in backend/.env before running db:seed.`
          );
        }
        continue;
      }

      const passwordHash = await bcrypt.hash(password, 12);

      await client.query(
        `
        INSERT INTO users (agency_id, full_name, email, password_hash, role, is_active)
        VALUES ($1, $2, $3, $4, $5, TRUE)
        ON CONFLICT (email) DO NOTHING
        `,
        [agency.id, fullName, email, passwordHash, account.role]
      );

      seededSummary.push(`${account.role} (${email})`);
    }

    await client.query('COMMIT');
    console.log(
      `Seed complete: Agency (${agency.id}) ready. Accounts seeded: ${seededSummary.join(', ')}.`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seedCore().catch((err: unknown) => {
  console.error('Core seed failed:', err);
  process.exit(1);
});
