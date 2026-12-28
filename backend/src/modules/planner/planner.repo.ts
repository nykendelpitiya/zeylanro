import type {
  RouteStopSummaryDto,
  VehicleDto,
  VehicleMatchConflictDto,
  VehicleOwnershipType,
  VehicleStatus,
} from '@zeylanro/shared';
import { query } from '../../config/db';

interface DestinationRow {
  id: string;
  name: string;
  slug: string;
  region: string;
}

export interface DestinationRouteRow {
  origin_destination_id: string;
  target_destination_id: string;
  duration_minutes: number;
  distance_km: string | number;
  notes: string | null;
}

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

interface MaintenanceConflictRow {
  vehicle_id: string;
  start_date: Date | string;
  end_date: Date | string;
  reason: string;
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

function mapVehicleRow(row: VehicleRow): VehicleDto {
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
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

export async function findPublishedDestinationsByIds(
  ids: string[]
): Promise<Map<string, RouteStopSummaryDto>> {
  if (ids.length === 0) return new Map();

  const result = await query<DestinationRow>(
    `SELECT id, name, slug, region
     FROM destinations
     WHERE is_published = TRUE AND id = ANY($1::uuid[])`,
    [ids]
  );

  const map = new Map<string, RouteStopSummaryDto>();
  for (const row of result.rows) {
    map.set(row.id, {
      id: row.id,
      name: row.name,
      slug: row.slug,
      region: row.region,
    });
  }
  return map;
}

export async function findRoutesForDestinationIds(
  ids: string[]
): Promise<DestinationRouteRow[]> {
  if (ids.length < 2) return [];

  const result = await query<DestinationRouteRow>(
    `SELECT origin_destination_id, target_destination_id, duration_minutes, distance_km, notes
     FROM destination_routes
     WHERE origin_destination_id = ANY($1::uuid[])
       AND target_destination_id = ANY($1::uuid[])`,
    [ids]
  );

  return result.rows;
}

export async function findAvailableVehiclesWithConflicts(
  startDate?: string,
  endDate?: string
): Promise<{
  vehicles: VehicleDto[];
  conflictsByVehicle: Map<string, VehicleMatchConflictDto>;
}> {
  const vehiclesRes = await query<VehicleRow>(
    `SELECT id, agency_id, registration_number, name, make, model, category, ideal_for,
            ownership_type, passenger_capacity, large_luggage_cap, medium_luggage_cap,
            cabin_luggage_cap, facilities, images, status, notes, created_at, updated_at
     FROM vehicles
     WHERE status = 'AVAILABLE'
     ORDER BY passenger_capacity ASC, created_at ASC`
  );

  const vehicles = vehiclesRes.rows.map(mapVehicleRow);
  const conflictsByVehicle = new Map<string, VehicleMatchConflictDto>();

  if (startDate && endDate && vehicles.length > 0) {
    const vehicleIds = vehicles.map((v) => v.id);
    const conflictRes = await query<MaintenanceConflictRow>(
      `SELECT vehicle_id, start_date, end_date, reason
       FROM vehicle_maintenance_blocks
       WHERE vehicle_id = ANY($1::uuid[])
         AND start_date <= $3::date
         AND end_date >= $2::date
       ORDER BY start_date ASC`,
      [vehicleIds, startDate, endDate]
    );

    for (const row of conflictRes.rows) {
      if (!conflictsByVehicle.has(row.vehicle_id)) {
        conflictsByVehicle.set(row.vehicle_id, {
          startDate: toDateOnly(row.start_date),
          endDate: toDateOnly(row.end_date),
          reason: row.reason,
        });
      }
    }
  }

  return { vehicles, conflictsByVehicle };
}
