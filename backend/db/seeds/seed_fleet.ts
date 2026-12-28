import path from 'path';
import dotenv from 'dotenv';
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

const SAMPLE_VEHICLES = [
  // ── Cars (2) ──────────────────────────────────────────────────────────────
  {
    registrationNumber: 'WP-CBE-4821',
    name: 'Private Car',
    make: 'Toyota',
    model: 'Premio / Axio',
    category: 'Cars',
    idealFor: 'Couples & Solo',
    ownershipType: 'AGENCY_OWNED',
    passengerCapacity: 3,
    largeLuggageCap: 2,
    mediumLuggageCap: 1,
    cabinLuggageCap: 2,
    facilities: ['Full A/C', 'Free Wi-Fi', 'English Driver', 'Free Water'],
    images: ['/images/fleet-sedan.webp'],
    status: 'AVAILABLE',
    notes: 'Best for airport pickups, solo trips, and couples.',
  },
  {
    registrationNumber: 'WP-CBD-7710',
    name: 'Hybrid Car',
    make: 'Honda',
    model: 'Grace',
    category: 'Cars',
    idealFor: 'City & Coast',
    ownershipType: 'AGENCY_OWNED',
    passengerCapacity: 3,
    largeLuggageCap: 2,
    mediumLuggageCap: 1,
    cabinLuggageCap: 2,
    facilities: ['Full A/C', 'Phone Charger', 'English Driver', 'Tinted Glass'],
    images: ['/images/fleet-hybrid-car.webp'],
    status: 'AVAILABLE',
    notes: 'Quiet, smooth car for city and highway drives.',
  },

  // ── SUVs (1) ──────────────────────────────────────────────────────────────
  {
    registrationNumber: 'WP-CAP-9034',
    name: 'Luxury 4x4 SUV',
    make: 'Toyota',
    model: 'Prado',
    category: 'SUVs',
    idealFor: 'Hill Country',
    ownershipType: 'AGENCY_OWNED',
    passengerCapacity: 4,
    largeLuggageCap: 3,
    mediumLuggageCap: 2,
    cabinLuggageCap: 3,
    facilities: ['4x4 Drive', 'High View', 'Phone Charger', 'Leather Seats'],
    images: ['/images/fleet-suv.webp'],
    status: 'AVAILABLE',
    notes: 'Strong 4x4 SUV for hill roads and mountain views.',
  },

  // ── Vans (2) ──────────────────────────────────────────────────────────────
  {
    registrationNumber: 'WP-KDH-5512',
    name: 'High-Roof Van',
    make: 'Toyota',
    model: 'KDH Super GL',
    category: 'Vans',
    idealFor: 'Small Groups',
    ownershipType: 'AGENCY_OWNED',
    passengerCapacity: 8,
    largeLuggageCap: 6,
    mediumLuggageCap: 4,
    cabinLuggageCap: 6,
    facilities: ['Reclining Seats', 'Big Boot', 'Cool Box', 'Rear A/C'],
    images: ['/images/fleet-van.webp'],
    status: 'AVAILABLE',
    notes: 'Extra headroom and luggage space for small groups.',
  },
  {
    registrationNumber: 'WP-KDH-6198',
    name: 'Family Van',
    make: 'Toyota',
    model: 'KDH Flat Roof',
    category: 'Vans',
    idealFor: 'Families (4–6)',
    ownershipType: 'PARTNER',
    passengerCapacity: 6,
    largeLuggageCap: 5,
    mediumLuggageCap: 3,
    cabinLuggageCap: 5,
    facilities: ['Full A/C', 'Baby Seat Ready', 'Music System', 'Phone Charger'],
    images: ['/images/fleet-family-van.webp'],
    status: 'AVAILABLE',
    notes: 'Spacious van for families with large suitcases.',
  },

  // ── Mini Buses (1) ────────────────────────────────────────────────────────
  {
    registrationNumber: 'WP-NC-3410',
    name: 'Tour Mini Bus',
    make: 'Toyota',
    model: 'Coaster',
    category: 'Mini Buses',
    idealFor: 'Large Groups',
    ownershipType: 'AGENCY_OWNED',
    passengerCapacity: 18,
    largeLuggageCap: 15,
    mediumLuggageCap: 8,
    cabinLuggageCap: 12,
    facilities: ['Guide Mic', 'Bag Racks', 'Full A/C', 'Wide Windows'],
    images: ['/images/fleet-coach.webp'],
    status: 'AVAILABLE',
    notes: 'Comfortable mini bus for big families and group tours.',
  },
] as const;

const REMOVED_SAMPLE_PLATES = [
  'WP-CBF-2190',
  'WP-CAQ-3812',
  'WP-CAR-6405',
  'WP-PD-8841',
  'WP-ND-4920',
  'WP-NE-7104',
] as const;

const SAMPLE_DRIVERS = [
  {
    fullName: 'Chaminda Bandara',
    phone: '+94 77 412 8890',
    licenseNumber: 'B-4489210',
    licenseExpiryDate: '2028-09-15',
    experienceYears: 14,
    status: 'ACTIVE',
    notes: 'Senior chauffeur specializing in Cultural Triangle and Hill Country routes. Fluent in English.',
  },
  {
    fullName: 'Nuwan Jayasinghe',
    phone: '+94 71 890 3341',
    licenseNumber: 'B-5120984',
    licenseExpiryDate: '2027-01-20',
    experienceYears: 9,
    status: 'ACTIVE',
    notes: 'KDH Van & SUV specialist. Experienced with family itineraries and wildlife park transfers.',
  },
  {
    fullName: 'Pradeep Kumara',
    phone: '+94 76 554 1920',
    licenseNumber: 'B-3901442',
    licenseExpiryDate: '2029-04-30',
    experienceYears: 16,
    status: 'ACTIVE',
    notes: 'Heavy passenger vehicle licensed for Toyota Coaster Mini Coach group circuits.',
  },
  {
    fullName: 'Roshan Fernando',
    phone: '+94 77 203 6678',
    licenseNumber: 'B-6204119',
    licenseExpiryDate: '2027-06-10',
    experienceYears: 7,
    status: 'ON_LEAVE',
    notes: 'South Coast and Airport Express specialist.',
  },
] as const;

const SAMPLE_GUIDES = [
  {
    fullName: 'Anura Wickramasinghe',
    phone: '+94 77 321 9087',
    licenseNumber: 'SLTDA-NG-1482',
    languages: ['English', 'German', 'Sinhala'],
    qualifications: 'SLTDA National Tourist Guide Lecturer — Archaeology & Buddhist Heritage',
    experienceYears: 15,
    status: 'ACTIVE',
  },
  {
    fullName: 'Malini Senanayake',
    phone: '+94 71 645 2210',
    licenseNumber: 'SLTDA-NG-2094',
    languages: ['English', 'French', 'Sinhala'],
    qualifications: 'SLTDA Licensed National Guide — Tea Heritage, Culinary & Boutique Tours',
    experienceYears: 11,
    status: 'ACTIVE',
  },
  {
    fullName: 'Kavinda Rajapaksa',
    phone: '+94 76 882 4419',
    licenseNumber: 'SLTDA-CG-3315',
    languages: ['English', 'Tamil', 'Sinhala'],
    qualifications: 'Certified Wildlife Naturalist & Chauffeur Guide (Yala, Wilpattu, Sinharaja)',
    experienceYears: 8,
    status: 'ACTIVE',
  },
] as const;

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const agencyRes = await client.query<{ id: string }>(
      `SELECT id FROM agencies WHERE slug = 'zeylanro-travels'
       UNION ALL
       SELECT id FROM agencies ORDER BY 1 LIMIT 1`
    );
    const agencyId = agencyRes.rows[0]?.id;
    if (!agencyId) {
      throw new Error('Default agency not found. Run npm run db:seed first.');
    }

    await client.query(
      `DELETE FROM vehicles WHERE agency_id = $1 AND registration_number = ANY($2::text[])`,
      [agencyId, REMOVED_SAMPLE_PLATES]
    );

    for (const v of SAMPLE_VEHICLES) {
      await client.query(
        `INSERT INTO vehicles (
          agency_id, registration_number, name, make, model, category, ideal_for,
          ownership_type, passenger_capacity, large_luggage_cap, medium_luggage_cap,
          cabin_luggage_cap, facilities, images, status, notes
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8::vehicle_ownership, $9, $10, $11,
          $12, $13::jsonb, $14::jsonb, $15::vehicle_status, $16
        )
        ON CONFLICT (agency_id, registration_number) DO UPDATE SET
          name = EXCLUDED.name,
          make = EXCLUDED.make,
          model = EXCLUDED.model,
          category = EXCLUDED.category,
          ideal_for = EXCLUDED.ideal_for,
          ownership_type = EXCLUDED.ownership_type,
          passenger_capacity = EXCLUDED.passenger_capacity,
          large_luggage_cap = EXCLUDED.large_luggage_cap,
          medium_luggage_cap = EXCLUDED.medium_luggage_cap,
          cabin_luggage_cap = EXCLUDED.cabin_luggage_cap,
          facilities = EXCLUDED.facilities,
          images = EXCLUDED.images,
          status = EXCLUDED.status,
          notes = EXCLUDED.notes`,
        [
          agencyId,
          v.registrationNumber,
          v.name,
          v.make,
          v.model,
          v.category,
          v.idealFor,
          v.ownershipType,
          v.passengerCapacity,
          v.largeLuggageCap,
          v.mediumLuggageCap,
          v.cabinLuggageCap,
          JSON.stringify(v.facilities),
          JSON.stringify(v.images),
          v.status,
          v.notes,
        ]
      );
    }

    for (const d of SAMPLE_DRIVERS) {
      await client.query(
        `INSERT INTO drivers (
          agency_id, full_name, phone, license_number, license_expiry_date,
          experience_years, status, notes
        ) VALUES (
          $1, $2, $3, $4, $5::date, $6, $7::staff_resource_status, $8
        )
        ON CONFLICT (agency_id, license_number) DO UPDATE SET
          full_name = EXCLUDED.full_name,
          phone = EXCLUDED.phone,
          license_expiry_date = EXCLUDED.license_expiry_date,
          experience_years = EXCLUDED.experience_years,
          status = EXCLUDED.status,
          notes = EXCLUDED.notes`,
        [
          agencyId,
          d.fullName,
          d.phone,
          d.licenseNumber,
          d.licenseExpiryDate,
          d.experienceYears,
          d.status,
          d.notes,
        ]
      );
    }

    const existingGuides = await client.query<{ full_name: string }>(
      `SELECT full_name FROM tour_guides WHERE agency_id = $1`,
      [agencyId]
    );
    const existingGuideNames = new Set(existingGuides.rows.map((r) => r.full_name));

    for (const g of SAMPLE_GUIDES) {
      if (existingGuideNames.has(g.fullName)) continue;
      await client.query(
        `INSERT INTO tour_guides (
          agency_id, full_name, phone, license_number, languages,
          qualifications, experience_years, status
        ) VALUES (
          $1, $2, $3, $4, $5::jsonb, $6, $7, $8::staff_resource_status
        )`,
        [
          agencyId,
          g.fullName,
          g.phone,
          g.licenseNumber,
          JSON.stringify(g.languages),
          g.qualifications,
          g.experienceYears,
          g.status,
        ]
      );
    }

    await client.query('COMMIT');
    console.log(
      `Seeded ${SAMPLE_VEHICLES.length} vehicles, ${SAMPLE_DRIVERS.length} drivers, and ${SAMPLE_GUIDES.length} tour guides.`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Failed to seed fleet resources:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

void main();
