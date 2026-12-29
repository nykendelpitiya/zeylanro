import type {
  CreateDriverInput,
  CreateMaintenanceBlockInput,
  CreateTourGuideInput,
  CreateVehicleInput,
  DriverDto,
  LicenseExpiryStatus,
  StaffResourceStatus,
  TourGuideDto,
  UpdateDriverInput,
  UpdateTourGuideInput,
  UpdateVehicleInput,
  VehicleDto,
  VehicleMaintenanceBlockDto,
  VehicleOwnershipType,
  VehicleStatus,
} from '@zeylanro/shared';
import { query } from '../../config/db';

interface VehicleRow {
  id: string;
  agency_id: string;
  registration_number: string;
  name: string;
  make: string;
  model: string;
  category: string;
  ideal_for: string | null;
  ownership_type: VehicleOwnershipType;
  passenger_capacity: number;
  large_luggage_cap: number;
  medium_luggage_cap: number;
  cabin_luggage_cap: number;
  facilities: unknown;
  images: unknown;
  status: VehicleStatus;
  notes: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface MaintenanceBlockRow {
  id: string;
  vehicle_id: string;
  start_date: Date | string;
  end_date: Date | string;
  reason: string;
  created_by: string | null;
  created_at: Date | string;
}

interface DriverRow {
  id: string;
  agency_id: string;
  full_name: string;
  phone: string;
  license_number: string;
  license_expiry_date: Date | string;
  experience_years: number;
  photo_url: string | null;
  notes: string | null;
  status: StaffResourceStatus;
  created_at: Date | string;
  updated_at: Date | string;
}

interface TourGuideRow {
  id: string;
  agency_id: string;
  full_name: string;
  phone: string;
  license_number: string | null;
  languages: unknown;
  qualifications: string | null;
  experience_years: number;
  photo_url: string | null;
  status: StaffResourceStatus;
  created_at: Date | string;
  updated_at: Date | string;
}

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === 'string');
}

function toIsoString(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : String(val);
}

function toDateOnly(val: Date | string): string {
  if (val instanceof Date) {
    const year = val.getUTCFullYear();
    const month = String(val.getUTCMonth() + 1).padStart(2, '0');
    const day = String(val.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return String(val).slice(0, 10);
}

function mapMaintenanceRow(row: MaintenanceBlockRow): VehicleMaintenanceBlockDto {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    startDate: toDateOnly(row.start_date),
    endDate: toDateOnly(row.end_date),
    reason: row.reason,
    createdBy: row.created_by,
    createdAt: toIsoString(row.created_at),
  };
}

function mapVehicleRow(
  row: VehicleRow,
  blocks?: VehicleMaintenanceBlockDto[]
): VehicleDto {
  return {
    id: row.id,
    agencyId: row.agency_id,
    registrationNumber: row.registration_number,
    name: row.name,
    make: row.make,
    model: row.model,
    category: row.category,
    idealFor: row.ideal_for,
    ownershipType: row.ownership_type,
    passengerCapacity: row.passenger_capacity,
    largeLuggageCap: row.large_luggage_cap,
    mediumLuggageCap: row.medium_luggage_cap,
    cabinLuggageCap: row.cabin_luggage_cap,
    facilities: toStringArray(row.facilities),
    images: toStringArray(row.images),
    status: row.status,
    notes: row.notes,
    ...(blocks ? { activeMaintenanceBlocks: blocks } : {}),
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

function computeLicenseExpiry(dateStr: string): {
  licenseStatus: LicenseExpiryStatus;
  daysUntilExpiry: number;
} {
  const today = new Date();
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const parts = dateStr.split('-').map(Number);
  const year = parts[0] ?? 1970;
  const month = (parts[1] ?? 1) - 1;
  const day = parts[2] ?? 1;
  const expiryUtc = Date.UTC(year, month, day);
  const diffDays = Math.floor((expiryUtc - todayUtc) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { licenseStatus: 'EXPIRED', daysUntilExpiry: diffDays };
  }
  if (diffDays <= 60) {
    return { licenseStatus: 'EXPIRING_SOON', daysUntilExpiry: diffDays };
  }
  return { licenseStatus: 'VALID', daysUntilExpiry: diffDays };
}

function mapDriverRow(row: DriverRow): DriverDto {
  const expiryDate = toDateOnly(row.license_expiry_date);
  const { licenseStatus, daysUntilExpiry } = computeLicenseExpiry(expiryDate);
  return {
    id: row.id,
    agencyId: row.agency_id,
    fullName: row.full_name,
    phone: row.phone,
    licenseNumber: row.license_number,
    licenseExpiryDate: expiryDate,
    experienceYears: row.experience_years,
    photoUrl: row.photo_url ?? null,
    notes: row.notes,
    status: row.status,
    licenseStatus,
    daysUntilExpiry,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

function mapTourGuideRow(row: TourGuideRow): TourGuideDto {
  return {
    id: row.id,
    agencyId: row.agency_id,
    fullName: row.full_name,
    phone: row.phone,
    licenseNumber: row.license_number,
    languages: toStringArray(row.languages),
    qualifications: row.qualifications,
    experienceYears: row.experience_years,
    photoUrl: row.photo_url ?? null,
    status: row.status,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

// ============================================================================
// Audit Helper
// ============================================================================

export async function insertFleetAuditLog(params: {
  agencyId: string;
  actorUserId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}): Promise<void> {
  await query(
    `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)`,
    [
      params.agencyId,
      params.actorUserId,
      params.action,
      params.entityType,
      params.entityId,
      JSON.stringify(params.metadata ?? {}),
      params.ipAddress ?? null,
    ]
  );
}

// ============================================================================
// Vehicles Repository
// ============================================================================

const VEHICLE_COLUMNS = `
  id, agency_id, registration_number, name, make, model, category, ideal_for,
  ownership_type, passenger_capacity, large_luggage_cap, medium_luggage_cap,
  cabin_luggage_cap, facilities, images, status, notes, created_at, updated_at
`;

export async function findPublicVehicles(category?: string): Promise<VehicleDto[]> {
  const params: unknown[] = [];
  let whereClause = `WHERE status = 'AVAILABLE'`;
  if (category && category !== 'all') {
    params.push(category);
    whereClause += ` AND LOWER(category) = LOWER($${params.length})`;
  }

  const result = await query<VehicleRow>(
    `SELECT ${VEHICLE_COLUMNS}
     FROM vehicles
     ${whereClause}
     ORDER BY passenger_capacity ASC, created_at ASC`,
    params
  );

  return result.rows.map((row) => mapVehicleRow(row));
}

export async function findAdminVehicles(agencyId: string): Promise<VehicleDto[]> {
  const [vehiclesRes, blocksRes] = await Promise.all([
    query<VehicleRow>(
      `SELECT ${VEHICLE_COLUMNS}
       FROM vehicles
       WHERE agency_id = $1
       ORDER BY passenger_capacity ASC, created_at DESC`,
      [agencyId]
    ),
    query<MaintenanceBlockRow>(
      `SELECT b.id, b.vehicle_id, b.start_date, b.end_date, b.reason, b.created_by, b.created_at
       FROM vehicle_maintenance_blocks b
       INNER JOIN vehicles v ON v.id = b.vehicle_id
       WHERE v.agency_id = $1
       ORDER BY b.start_date ASC`,
      [agencyId]
    ),
  ]);

  const blocksByVehicle = new Map<string, VehicleMaintenanceBlockDto[]>();
  for (const row of blocksRes.rows) {
    const list = blocksByVehicle.get(row.vehicle_id) ?? [];
    list.push(mapMaintenanceRow(row));
    blocksByVehicle.set(row.vehicle_id, list);
  }

  return vehiclesRes.rows.map((row) =>
    mapVehicleRow(row, blocksByVehicle.get(row.id) ?? [])
  );
}

export async function findVehicleById(
  agencyId: string,
  id: string
): Promise<VehicleDto | null> {
  const result = await query<VehicleRow>(
    `SELECT ${VEHICLE_COLUMNS}
     FROM vehicles
     WHERE agency_id = $1 AND id = $2
     LIMIT 1`,
    [agencyId, id]
  );
  const row = result.rows[0];
  return row ? mapVehicleRow(row) : null;
}

export async function createVehicle(
  agencyId: string,
  input: CreateVehicleInput
): Promise<VehicleDto> {
  const result = await query<VehicleRow>(
    `INSERT INTO vehicles (
       agency_id, registration_number, name, make, model, category, ideal_for,
       ownership_type, passenger_capacity, large_luggage_cap, medium_luggage_cap,
       cabin_luggage_cap, facilities, images, status, notes
     ) VALUES (
       $1, $2, $3, $4, $5, $6, $7,
       $8::vehicle_ownership, $9, $10, $11,
       $12, $13::jsonb, $14::jsonb, $15::vehicle_status, $16
     )
     RETURNING ${VEHICLE_COLUMNS}`,
    [
      agencyId,
      input.registrationNumber.toUpperCase(),
      input.name,
      input.make,
      input.model,
      input.category,
      input.idealFor ?? null,
      input.ownershipType,
      input.passengerCapacity,
      input.largeLuggageCap,
      input.mediumLuggageCap,
      input.cabinLuggageCap,
      JSON.stringify(input.facilities),
      JSON.stringify(input.images),
      input.status,
      input.notes ?? null,
    ]
  );

  return mapVehicleRow(result.rows[0]!, []);
}

export async function updateVehicle(
  agencyId: string,
  id: string,
  input: UpdateVehicleInput
): Promise<VehicleDto | null> {
  const sets: string[] = [];
  const params: unknown[] = [agencyId, id];

  const push = (col: string, val: unknown, cast = '') => {
    params.push(val);
    sets.push(`${col} = $${params.length}${cast}`);
  };

  if (input.registrationNumber !== undefined)
    push('registration_number', input.registrationNumber.toUpperCase());
  if (input.name !== undefined) push('name', input.name);
  if (input.make !== undefined) push('make', input.make);
  if (input.model !== undefined) push('model', input.model);
  if (input.category !== undefined) push('category', input.category);
  if (input.idealFor !== undefined) push('ideal_for', input.idealFor ?? null);
  if (input.ownershipType !== undefined)
    push('ownership_type', input.ownershipType, '::vehicle_ownership');
  if (input.passengerCapacity !== undefined)
    push('passenger_capacity', input.passengerCapacity);
  if (input.largeLuggageCap !== undefined) push('large_luggage_cap', input.largeLuggageCap);
  if (input.mediumLuggageCap !== undefined)
    push('medium_luggage_cap', input.mediumLuggageCap);
  if (input.cabinLuggageCap !== undefined) push('cabin_luggage_cap', input.cabinLuggageCap);
  if (input.facilities !== undefined)
    push('facilities', JSON.stringify(input.facilities), '::jsonb');
  if (input.images !== undefined)
    push('images', JSON.stringify(input.images), '::jsonb');
  if (input.status !== undefined) push('status', input.status, '::vehicle_status');
  if (input.notes !== undefined) push('notes', input.notes ?? null);

  if (sets.length === 0) {
    return findVehicleById(agencyId, id);
  }

  const result = await query<VehicleRow>(
    `UPDATE vehicles
     SET ${sets.join(', ')}
     WHERE agency_id = $1 AND id = $2
     RETURNING ${VEHICLE_COLUMNS}`,
    params
  );

  const row = result.rows[0];
  return row ? mapVehicleRow(row) : null;
}

export async function deleteVehicle(agencyId: string, id: string): Promise<boolean> {
  const result = await query(
    `DELETE FROM vehicles WHERE agency_id = $1 AND id = $2 RETURNING id`,
    [agencyId, id]
  );
  return (result.rowCount ?? 0) > 0;
}

// ============================================================================
// Maintenance Blocks Repository
// ============================================================================

export async function findMaintenanceBlocksByVehicle(
  agencyId: string,
  vehicleId: string
): Promise<VehicleMaintenanceBlockDto[]> {
  const result = await query<MaintenanceBlockRow>(
    `SELECT b.id, b.vehicle_id, b.start_date, b.end_date, b.reason, b.created_by, b.created_at
     FROM vehicle_maintenance_blocks b
     INNER JOIN vehicles v ON v.id = b.vehicle_id
     WHERE v.agency_id = $1 AND b.vehicle_id = $2
     ORDER BY b.start_date ASC`,
    [agencyId, vehicleId]
  );
  return result.rows.map(mapMaintenanceRow);
}

export async function createMaintenanceBlock(
  vehicleId: string,
  actorUserId: string,
  input: CreateMaintenanceBlockInput
): Promise<VehicleMaintenanceBlockDto> {
  const result = await query<MaintenanceBlockRow>(
    `INSERT INTO vehicle_maintenance_blocks (vehicle_id, start_date, end_date, reason, created_by)
     VALUES ($1, $2::date, $3::date, $4, $5)
     RETURNING id, vehicle_id, start_date, end_date, reason, created_by, created_at`,
    [vehicleId, input.startDate, input.endDate, input.reason, actorUserId]
  );
  return mapMaintenanceRow(result.rows[0]!);
}

export async function deleteMaintenanceBlock(
  agencyId: string,
  blockId: string
): Promise<boolean> {
  const result = await query(
    `DELETE FROM vehicle_maintenance_blocks b
     USING vehicles v
     WHERE b.vehicle_id = v.id AND v.agency_id = $1 AND b.id = $2
     RETURNING b.id`,
    [agencyId, blockId]
  );
  return (result.rowCount ?? 0) > 0;
}

// ============================================================================
// Drivers Repository
// ============================================================================

const DRIVER_COLUMNS = `
  id, agency_id, full_name, phone, license_number, license_expiry_date,
  experience_years, photo_url, notes, status, created_at, updated_at
`;

export async function findAdminDrivers(agencyId: string): Promise<DriverDto[]> {
  const result = await query<DriverRow>(
    `SELECT ${DRIVER_COLUMNS}
     FROM drivers
     WHERE agency_id = $1
     ORDER BY license_expiry_date ASC, full_name ASC`,
    [agencyId]
  );
  return result.rows.map(mapDriverRow);
}

export async function findDriverById(
  agencyId: string,
  id: string
): Promise<DriverDto | null> {
  const result = await query<DriverRow>(
    `SELECT ${DRIVER_COLUMNS}
     FROM drivers
     WHERE agency_id = $1 AND id = $2
     LIMIT 1`,
    [agencyId, id]
  );
  const row = result.rows[0];
  return row ? mapDriverRow(row) : null;
}

export async function createDriver(
  agencyId: string,
  input: CreateDriverInput
): Promise<DriverDto> {
  const result = await query<DriverRow>(
    `INSERT INTO drivers (
       agency_id, full_name, phone, license_number, license_expiry_date,
       experience_years, photo_url, notes, status
     ) VALUES (
       $1, $2, $3, $4, $5::date, $6, $7, $8, $9::staff_resource_status
     )
     RETURNING ${DRIVER_COLUMNS}`,
    [
      agencyId,
      input.fullName,
      input.phone,
      input.licenseNumber.toUpperCase(),
      input.licenseExpiryDate,
      input.experienceYears,
      input.photoUrl || null,
      input.notes ?? null,
      input.status,
    ]
  );
  return mapDriverRow(result.rows[0]!);
}

export async function updateDriver(
  agencyId: string,
  id: string,
  input: UpdateDriverInput
): Promise<DriverDto | null> {
  const sets: string[] = [];
  const params: unknown[] = [agencyId, id];

  const push = (col: string, val: unknown, cast = '') => {
    params.push(val);
    sets.push(`${col} = $${params.length}${cast}`);
  };

  if (input.fullName !== undefined) push('full_name', input.fullName);
  if (input.phone !== undefined) push('phone', input.phone);
  if (input.licenseNumber !== undefined)
    push('license_number', input.licenseNumber.toUpperCase());
  if (input.licenseExpiryDate !== undefined)
    push('license_expiry_date', input.licenseExpiryDate, '::date');
  if (input.experienceYears !== undefined) push('experience_years', input.experienceYears);
  if (input.photoUrl !== undefined) push('photo_url', input.photoUrl || null);
  if (input.notes !== undefined) push('notes', input.notes ?? null);
  if (input.status !== undefined) push('status', input.status, '::staff_resource_status');

  if (sets.length === 0) {
    return findDriverById(agencyId, id);
  }

  const result = await query<DriverRow>(
    `UPDATE drivers
     SET ${sets.join(', ')}
     WHERE agency_id = $1 AND id = $2
     RETURNING ${DRIVER_COLUMNS}`,
    params
  );
  const row = result.rows[0];
  return row ? mapDriverRow(row) : null;
}

export async function deleteDriver(agencyId: string, id: string): Promise<boolean> {
  const result = await query(
    `DELETE FROM drivers WHERE agency_id = $1 AND id = $2 RETURNING id`,
    [agencyId, id]
  );
  return (result.rowCount ?? 0) > 0;
}

// ============================================================================
// Tour Guides Repository
// ============================================================================

const GUIDE_COLUMNS = `
  id, agency_id, full_name, phone, license_number, languages,
  qualifications, experience_years, photo_url, status, created_at, updated_at
`;

export async function findAdminTourGuides(agencyId: string): Promise<TourGuideDto[]> {
  const result = await query<TourGuideRow>(
    `SELECT ${GUIDE_COLUMNS}
     FROM tour_guides
     WHERE agency_id = $1
     ORDER BY full_name ASC`,
    [agencyId]
  );
  return result.rows.map(mapTourGuideRow);
}

export async function findTourGuideById(
  agencyId: string,
  id: string
): Promise<TourGuideDto | null> {
  const result = await query<TourGuideRow>(
    `SELECT ${GUIDE_COLUMNS}
     FROM tour_guides
     WHERE agency_id = $1 AND id = $2
     LIMIT 1`,
    [agencyId, id]
  );
  const row = result.rows[0];
  return row ? mapTourGuideRow(row) : null;
}

export async function createTourGuide(
  agencyId: string,
  input: CreateTourGuideInput
): Promise<TourGuideDto> {
  const result = await query<TourGuideRow>(
    `INSERT INTO tour_guides (
       agency_id, full_name, phone, license_number, languages,
       qualifications, experience_years, photo_url, status
     ) VALUES (
       $1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9::staff_resource_status
     )
     RETURNING ${GUIDE_COLUMNS}`,
    [
      agencyId,
      input.fullName,
      input.phone,
      input.licenseNumber ?? null,
      JSON.stringify(input.languages),
      input.qualifications ?? null,
      input.experienceYears,
      input.photoUrl || null,
      input.status,
    ]
  );
  return mapTourGuideRow(result.rows[0]!);
}

export async function updateTourGuide(
  agencyId: string,
  id: string,
  input: UpdateTourGuideInput
): Promise<TourGuideDto | null> {
  const sets: string[] = [];
  const params: unknown[] = [agencyId, id];

  const push = (col: string, val: unknown, cast = '') => {
    params.push(val);
    sets.push(`${col} = $${params.length}${cast}`);
  };

  if (input.fullName !== undefined) push('full_name', input.fullName);
  if (input.phone !== undefined) push('phone', input.phone);
  if (input.licenseNumber !== undefined) push('license_number', input.licenseNumber ?? null);
  if (input.languages !== undefined)
    push('languages', JSON.stringify(input.languages), '::jsonb');
  if (input.qualifications !== undefined)
    push('qualifications', input.qualifications ?? null);
  if (input.experienceYears !== undefined) push('experience_years', input.experienceYears);
  if (input.photoUrl !== undefined) push('photo_url', input.photoUrl || null);
  if (input.status !== undefined) push('status', input.status, '::staff_resource_status');

  if (sets.length === 0) {
    return findTourGuideById(agencyId, id);
  }

  const result = await query<TourGuideRow>(
    `UPDATE tour_guides
     SET ${sets.join(', ')}
     WHERE agency_id = $1 AND id = $2
     RETURNING ${GUIDE_COLUMNS}`,
    params
  );
  const row = result.rows[0];
  return row ? mapTourGuideRow(row) : null;
}

export async function deleteTourGuide(agencyId: string, id: string): Promise<boolean> {
  const result = await query(
    `DELETE FROM tour_guides WHERE agency_id = $1 AND id = $2 RETURNING id`,
    [agencyId, id]
  );
  return (result.rowCount ?? 0) > 0;
}
