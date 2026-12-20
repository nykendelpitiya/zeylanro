import path from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';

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

    // 2. Seed initial Super Administrator
    const adminName = process.env.SEED_ADMIN_NAME || 'ZEYLANRO Super Admin';
    const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@zeylanro.com').toLowerCase();
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345!';
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    await client.query(
      `
      INSERT INTO users (agency_id, full_name, email, password_hash, role, is_active)
      VALUES ($1, $2, $3, $4, 'SUPER_ADMIN', TRUE)
      ON CONFLICT (email) DO NOTHING
      `,
      [agency.id, adminName, adminEmail, passwordHash]
    );

    await client.query('COMMIT');
    console.log(`Seed complete: Agency (${agency.id}) and Super Admin (${adminEmail}) ready.`);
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
