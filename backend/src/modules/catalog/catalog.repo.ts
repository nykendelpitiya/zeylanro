import type { PoolClient } from 'pg';
import type {
  CreateDestinationInput,
  CreateTourPackageInput,
  DestinationDto,
  DestinationRouteDto,
  NearbyPlaceDto,
  PackageStopDto,
  TourPackageDto,
  UpdateDestinationInput,
  UpdateTourPackageInput,
  UpsertDestinationRouteInput,
} from '@zeylanro/shared';
import { query, withTransaction } from '../../config/db';

interface DestinationRow {
  id: string;
  agency_id: string;
  name: string;
  slug: string;
  category: string;
  region: string;
  drive_from_colombo: string | null;
  best_season: string | null;
  ideal_stay: string | null;
  summary: string;
  description: string;
  highlights: unknown;
  attractions: unknown;
  image_url: string | null;
  hero_image_url: string | null;
  coords_label: string | null;
  map_pin_x: string | number | null;
  map_pin_y: string | number | null;
  nearby_places: unknown;
  gallery: unknown;
  is_featured: boolean;
  is_published: boolean;
  created_at: Date | string;
  updated_at: Date | string;
}

interface DestinationRouteRow {
  id: string;
  origin_destination_id: string;
  origin_name: string;
  origin_slug: string;
  target_destination_id: string;
  target_name: string;
  target_slug: string;
  duration_minutes: number;
  distance_km: string | number;
  notes: string | null;
}

interface TourPackageRow {
  id: string;
  agency_id: string;
  title: string;
  slug: string;
  category: string;
  duration_days: number;
  duration_nights: number;
  starting_price: string | number;
  original_price: string | number | null;
  summary: string;
  description: string;
  inclusions: unknown;
  exclusions: unknown;
  cover_image_url: string | null;
  gallery: unknown;
  is_featured: boolean;
  is_published: boolean;
  created_at: Date | string;
  updated_at: Date | string;
}

interface PackageStopRow {
  package_id: string;
  destination_id: string;
  destination_name: string;
  destination_slug: string;
  destination_region: string;
  destination_image_url: string | null;
  day_number: number;
  stop_order: number;
  notes: string | null;
}

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === 'string');
}

function toNearbyPlacesArray(val: unknown): NearbyPlaceDto[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === 'object' && item !== null
    )
    .map((item) => ({
      name: typeof item.name === 'string' ? item.name : '',
      distance: typeof item.distance === 'string' ? item.distance : '',
      description: typeof item.description === 'string' ? item.description : '',
      imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : null,
    }))
    .filter((item) => item.name.length > 0);
}

function toIsoString(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : String(val);
}

function mapDestinationRow(row: DestinationRow): DestinationDto {
  return {
    id: row.id,
    agencyId: row.agency_id,
    name: row.name,
    slug: row.slug,
    category: row.category,
    region: row.region,
    driveFromColombo: row.drive_from_colombo,
    bestSeason: row.best_season,
    idealStay: row.ideal_stay,
    summary: row.summary,
    description: row.description,
    highlights: toStringArray(row.highlights),
    attractions: toStringArray(row.attractions),
    imageUrl: row.image_url,
    heroImageUrl: row.hero_image_url,
    coordsLabel: row.coords_label,
    mapPinX: row.map_pin_x !== null && row.map_pin_x !== undefined ? Number(row.map_pin_x) : null,
    mapPinY: row.map_pin_y !== null && row.map_pin_y !== undefined ? Number(row.map_pin_y) : null,
    nearbyPlaces: toNearbyPlacesArray(row.nearby_places),
    gallery: toStringArray(row.gallery),
    isFeatured: row.is_featured,
    isPublished: row.is_published,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

function mapRouteRow(row: DestinationRouteRow): DestinationRouteDto {
  return {
    id: row.id,
    originDestinationId: row.origin_destination_id,
    originName: row.origin_name,
    originSlug: row.origin_slug,
    targetDestinationId: row.target_destination_id,
    targetName: row.target_name,
    targetSlug: row.target_slug,
    durationMinutes: Number(row.duration_minutes),
    distanceKm: Number(row.distance_km),
    notes: row.notes,
  };
}

function mapPackageRow(row: TourPackageRow, stops: PackageStopDto[]): TourPackageDto {
  return {
    id: row.id,
    agencyId: row.agency_id,
    title: row.title,
    slug: row.slug,
    category: row.category,
    durationDays: Number(row.duration_days),
    durationNights: Number(row.duration_nights),
    startingPrice: Number(row.starting_price),
    originalPrice: row.original_price !== null ? Number(row.original_price) : null,
    summary: row.summary,
    description: row.description,
    inclusions: toStringArray(row.inclusions),
    exclusions: toStringArray(row.exclusions),
    coverImageUrl: row.cover_image_url,
    gallery: toStringArray(row.gallery),
    isFeatured: row.is_featured,
    isPublished: row.is_published,
    stops,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

const DESTINATION_COLUMNS = `
  id, agency_id, name, slug, category, region,
  drive_from_colombo, best_season, ideal_stay,
  summary, description, highlights, attractions,
  image_url, hero_image_url, coords_label, map_pin_x, map_pin_y, nearby_places,
  gallery, is_featured, is_published,
  created_at, updated_at
`;

const TOUR_PACKAGE_COLUMNS = `
  id, agency_id, title, slug, category,
  duration_days, duration_nights, starting_price, original_price,
  summary, description, inclusions, exclusions,
  cover_image_url, gallery, is_featured, is_published,
  created_at, updated_at
`;

export async function findDefaultPublicAgencyId(): Promise<string | null> {
  const result = await query<{ id: string }>(
    `SELECT id
     FROM agencies
     WHERE is_active = TRUE
     ORDER BY CASE WHEN slug = 'zeylanro-travels' THEN 0 ELSE 1 END, created_at ASC
     LIMIT 1`
  );
  return result.rows[0]?.id ?? null;
}

export interface DestinationListFilter {
  agencyId: string;
  publishedOnly: boolean;
  q?: string;
  category?: string;
  featured?: boolean;
  page: number;
  limit: number;
}

export async function listDestinations(filter: DestinationListFilter): Promise<{
  items: DestinationDto[];
  total: number;
}> {
  const conditions: string[] = ['agency_id = $1'];
  const params: unknown[] = [filter.agencyId];

  if (filter.publishedOnly) {
    conditions.push('is_published = TRUE');
  }
  if (filter.category && filter.category !== 'all') {
    params.push(filter.category);
    conditions.push(`category = $${params.length}`);
  }
  if (typeof filter.featured === 'boolean') {
    params.push(filter.featured);
    conditions.push(`is_featured = $${params.length}`);
  }
  if (filter.q && filter.q.trim().length > 0) {
    params.push(`%${filter.q.trim()}%`);
    const idx = params.length;
    conditions.push(
      `(name ILIKE $${idx} OR region ILIKE $${idx} OR summary ILIKE $${idx})`
    );
  }

  const whereClause = conditions.join(' AND ');

  const countRes = await query<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM destinations WHERE ${whereClause}`,
    params
  );
  const total = Number(countRes.rows[0]?.total ?? 0);

  const offset = (filter.page - 1) * filter.limit;
  const limitIdx = params.length + 1;
  const offsetIdx = params.length + 2;

  const listRes = await query<DestinationRow>(
    `SELECT ${DESTINATION_COLUMNS}
     FROM destinations
     WHERE ${whereClause}
     ORDER BY is_featured DESC, name ASC
     LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    [...params, filter.limit, offset]
  );

  return {
    items: listRes.rows.map(mapDestinationRow),
    total,
  };
}

export async function findDestinationBySlug(
  agencyId: string,
  slug: string,
  publishedOnly: boolean
): Promise<DestinationDto | null> {
  const res = await query<DestinationRow>(
    `SELECT ${DESTINATION_COLUMNS}
     FROM destinations
     WHERE agency_id = $1
       AND slug = $2
       ${publishedOnly ? 'AND is_published = TRUE' : ''}
     LIMIT 1`,
    [agencyId, slug]
  );
  const row = res.rows[0];
  return row ? mapDestinationRow(row) : null;
}

export async function findDestinationById(
  agencyId: string,
  id: string
): Promise<DestinationDto | null> {
  const res = await query<DestinationRow>(
    `SELECT ${DESTINATION_COLUMNS}
     FROM destinations
     WHERE agency_id = $1 AND id = $2
     LIMIT 1`,
    [agencyId, id]
  );
  const row = res.rows[0];
  return row ? mapDestinationRow(row) : null;
}

export async function createDestination(
  agencyId: string,
  input: CreateDestinationInput
): Promise<DestinationDto> {
  const res = await query<DestinationRow>(
    `INSERT INTO destinations (
       agency_id, name, slug, category, region,
       drive_from_colombo, best_season, ideal_stay,
       summary, description, highlights, attractions,
       image_url, hero_image_url, coords_label, map_pin_x, map_pin_y, nearby_places,
       gallery, is_featured, is_published
     )
     VALUES (
       $1, $2, $3, $4, $5,
       $6, $7, $8,
       $9, $10, $11::jsonb, $12::jsonb,
       $13, $14, $15, $16, $17, $18::jsonb,
       $19::jsonb, $20, $21
     )
     RETURNING ${DESTINATION_COLUMNS}`,
    [
      agencyId,
      input.name,
      input.slug,
      input.category,
      input.region,
      input.driveFromColombo ?? null,
      input.bestSeason ?? null,
      input.idealStay ?? null,
      input.summary,
      input.description,
      JSON.stringify(input.highlights),
      JSON.stringify(input.attractions),
      input.imageUrl ?? null,
      input.heroImageUrl ?? null,
      input.coordsLabel ?? null,
      input.mapPinX ?? null,
      input.mapPinY ?? null,
      JSON.stringify(input.nearbyPlaces),
      JSON.stringify(input.gallery),
      input.isFeatured,
      input.isPublished,
    ]
  );
  const row = res.rows[0];
  if (!row) {
    throw new Error('Failed to create destination record');
  }
  return mapDestinationRow(row);
}

export async function updateDestination(
  agencyId: string,
  id: string,
  input: UpdateDestinationInput
): Promise<DestinationDto | null> {
  const sets: string[] = [];
  const params: unknown[] = [agencyId, id];

  const addField = (column: string, value: unknown, cast = '') => {
    params.push(value);
    sets.push(`${column} = $${params.length}${cast}`);
  };

  if (input.name !== undefined) addField('name', input.name);
  if (input.slug !== undefined) addField('slug', input.slug);
  if (input.category !== undefined) addField('category', input.category);
  if (input.region !== undefined) addField('region', input.region);
  if (input.driveFromColombo !== undefined)
    addField('drive_from_colombo', input.driveFromColombo);
  if (input.bestSeason !== undefined) addField('best_season', input.bestSeason);
  if (input.idealStay !== undefined) addField('ideal_stay', input.idealStay);
  if (input.summary !== undefined) addField('summary', input.summary);
  if (input.description !== undefined) addField('description', input.description);
  if (input.highlights !== undefined)
    addField('highlights', JSON.stringify(input.highlights), '::jsonb');
  if (input.attractions !== undefined)
    addField('attractions', JSON.stringify(input.attractions), '::jsonb');
  if (input.imageUrl !== undefined) addField('image_url', input.imageUrl);
  if (input.heroImageUrl !== undefined) addField('hero_image_url', input.heroImageUrl);
  if (input.coordsLabel !== undefined) addField('coords_label', input.coordsLabel);
  if (input.mapPinX !== undefined) addField('map_pin_x', input.mapPinX);
  if (input.mapPinY !== undefined) addField('map_pin_y', input.mapPinY);
  if (input.nearbyPlaces !== undefined)
    addField('nearby_places', JSON.stringify(input.nearbyPlaces), '::jsonb');
  if (input.gallery !== undefined)
    addField('gallery', JSON.stringify(input.gallery), '::jsonb');
  if (input.isFeatured !== undefined) addField('is_featured', input.isFeatured);
  if (input.isPublished !== undefined) addField('is_published', input.isPublished);

  if (sets.length === 0) {
    return findDestinationById(agencyId, id);
  }

  const res = await query<DestinationRow>(
    `UPDATE destinations
     SET ${sets.join(', ')}
     WHERE agency_id = $1 AND id = $2
     RETURNING ${DESTINATION_COLUMNS}`,
    params
  );
  const row = res.rows[0];
  return row ? mapDestinationRow(row) : null;
}

export async function deleteDestination(
  agencyId: string,
  id: string
): Promise<boolean> {
  const res = await query<{ id: string }>(
    `DELETE FROM destinations
     WHERE agency_id = $1 AND id = $2
     RETURNING id`,
    [agencyId, id]
  );
  return (res.rowCount ?? 0) > 0;
}

export async function listDestinationRoutes(
  agencyId: string,
  originDestinationId?: string
): Promise<DestinationRouteDto[]> {
  const params: unknown[] = [agencyId];
  let originClause = '';
  if (originDestinationId) {
    params.push(originDestinationId);
    originClause = `AND r.origin_destination_id = $${params.length}`;
  }

  const res = await query<DestinationRouteRow>(
    `SELECT
       r.id,
       r.origin_destination_id,
       orig.name AS origin_name,
       orig.slug AS origin_slug,
       r.target_destination_id,
       tgt.name AS target_name,
       tgt.slug AS target_slug,
       r.duration_minutes,
       r.distance_km,
       r.notes
     FROM destination_routes r
     INNER JOIN destinations orig ON orig.id = r.origin_destination_id
     INNER JOIN destinations tgt ON tgt.id = r.target_destination_id
     WHERE r.agency_id = $1
       ${originClause}
     ORDER BY orig.name ASC, tgt.name ASC`,
    params
  );

  return res.rows.map(mapRouteRow);
}

export async function upsertDestinationRoute(
  agencyId: string,
  input: UpsertDestinationRouteInput
): Promise<DestinationRouteDto> {
  const upsertRes = await query<{ id: string }>(
    `INSERT INTO destination_routes (
       agency_id, origin_destination_id, target_destination_id,
       duration_minutes, distance_km, notes
     )
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (agency_id, origin_destination_id, target_destination_id)
     DO UPDATE SET
       duration_minutes = EXCLUDED.duration_minutes,
       distance_km = EXCLUDED.distance_km,
       notes = EXCLUDED.notes
     RETURNING id`,
    [
      agencyId,
      input.originDestinationId,
      input.targetDestinationId,
      input.durationMinutes,
      input.distanceKm,
      input.notes ?? null,
    ]
  );

  const routeId = upsertRes.rows[0]?.id;
  if (!routeId) {
    throw new Error('Failed to upsert destination route');
  }

  const detailRes = await query<DestinationRouteRow>(
    `SELECT
       r.id,
       r.origin_destination_id,
       orig.name AS origin_name,
       orig.slug AS origin_slug,
       r.target_destination_id,
       tgt.name AS target_name,
       tgt.slug AS target_slug,
       r.duration_minutes,
       r.distance_km,
       r.notes
     FROM destination_routes r
     INNER JOIN destinations orig ON orig.id = r.origin_destination_id
     INNER JOIN destinations tgt ON tgt.id = r.target_destination_id
     WHERE r.id = $1
     LIMIT 1`,
    [routeId]
  );

  const row = detailRes.rows[0];
  if (!row) {
    throw new Error('Route not found after upsert');
  }
  return mapRouteRow(row);
}

export async function deleteDestinationRoute(
  agencyId: string,
  id: string
): Promise<boolean> {
  const res = await query<{ id: string }>(
    `DELETE FROM destination_routes
     WHERE agency_id = $1 AND id = $2
     RETURNING id`,
    [agencyId, id]
  );
  return (res.rowCount ?? 0) > 0;
}

async function fetchStopsForPackages(
  packageIds: string[],
  client?: PoolClient
): Promise<Map<string, PackageStopDto[]>> {
  const map = new Map<string, PackageStopDto[]>();
  if (packageIds.length === 0) return map;

  const runner = client
    ? (sql: string, params: unknown[]) => client.query<PackageStopRow>(sql, params)
    : (sql: string, params: unknown[]) => query<PackageStopRow>(sql, params);

  const res = await runner(
    `SELECT
       tpd.package_id,
       tpd.destination_id,
       d.name AS destination_name,
       d.slug AS destination_slug,
       d.region AS destination_region,
       d.image_url AS destination_image_url,
       tpd.day_number,
       tpd.stop_order,
       tpd.notes
     FROM tour_package_destinations tpd
     INNER JOIN destinations d ON d.id = tpd.destination_id
     WHERE tpd.package_id = ANY($1::uuid[])
     ORDER BY tpd.day_number ASC, tpd.stop_order ASC`,
    [packageIds]
  );

  for (const row of res.rows) {
    const list = map.get(row.package_id) ?? [];
    list.push({
      destinationId: row.destination_id,
      destinationName: row.destination_name,
      destinationSlug: row.destination_slug,
      destinationRegion: row.destination_region,
      destinationImageUrl: row.destination_image_url,
      dayNumber: Number(row.day_number),
      stopOrder: Number(row.stop_order),
      notes: row.notes,
    });
    map.set(row.package_id, list);
  }

  return map;
}

export interface TourPackageListFilter {
  agencyId: string;
  publishedOnly: boolean;
  q?: string;
  category?: string;
  featured?: boolean;
  minDays?: number;
  maxDays?: number;
  page: number;
  limit: number;
}

export async function listTourPackages(filter: TourPackageListFilter): Promise<{
  items: TourPackageDto[];
  total: number;
}> {
  const conditions: string[] = ['agency_id = $1'];
  const params: unknown[] = [filter.agencyId];

  if (filter.publishedOnly) {
    conditions.push('is_published = TRUE');
  }
  if (filter.category && filter.category !== 'all') {
    params.push(filter.category);
    conditions.push(`category = $${params.length}`);
  }
  if (typeof filter.featured === 'boolean') {
    params.push(filter.featured);
    conditions.push(`is_featured = $${params.length}`);
  }
  if (typeof filter.minDays === 'number') {
    params.push(filter.minDays);
    conditions.push(`duration_days >= $${params.length}`);
  }
  if (typeof filter.maxDays === 'number') {
    params.push(filter.maxDays);
    conditions.push(`duration_days <= $${params.length}`);
  }
  if (filter.q && filter.q.trim().length > 0) {
    params.push(`%${filter.q.trim()}%`);
    const idx = params.length;
    conditions.push(`(title ILIKE $${idx} OR summary ILIKE $${idx})`);
  }

  const whereClause = conditions.join(' AND ');

  const countRes = await query<{ total: string }>(
    `SELECT COUNT(*)::text AS total FROM tour_packages WHERE ${whereClause}`,
    params
  );
  const total = Number(countRes.rows[0]?.total ?? 0);

  const offset = (filter.page - 1) * filter.limit;
  const limitIdx = params.length + 1;
  const offsetIdx = params.length + 2;

  const pkgRes = await query<TourPackageRow>(
    `SELECT ${TOUR_PACKAGE_COLUMNS}
     FROM tour_packages
     WHERE ${whereClause}
     ORDER BY is_featured DESC, duration_days ASC, title ASC
     LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    [...params, filter.limit, offset]
  );

  const packageIds = pkgRes.rows.map((r) => r.id);
  const stopsMap = await fetchStopsForPackages(packageIds);

  return {
    items: pkgRes.rows.map((row) => mapPackageRow(row, stopsMap.get(row.id) ?? [])),
    total,
  };
}

export async function listRelatedPackagesByDestination(
  agencyId: string,
  destinationId: string,
  category?: string
): Promise<TourPackageDto[]> {
  const pkgCols = TOUR_PACKAGE_COLUMNS.split(',')
    .map((c) => `tp.${c.trim()}`)
    .join(', ');

  // Rank packages: 0 = explicitly stops at this destination, 1 = same category, 2 = featured fallback
  const pkgRes = await query<TourPackageRow>(
    `SELECT ${pkgCols}
     FROM tour_packages tp
     WHERE tp.agency_id = $1
       AND tp.is_published = TRUE
     ORDER BY
       CASE
         WHEN EXISTS (
           SELECT 1
           FROM tour_package_destinations tpd
           WHERE tpd.package_id = tp.id AND tpd.destination_id = $2
         ) THEN 0
         WHEN $3::text IS NOT NULL AND tp.category = $3::text THEN 1
         ELSE 2
       END ASC,
       tp.is_featured DESC,
       tp.duration_days ASC
     LIMIT 3`,
    [agencyId, destinationId, category ?? null]
  );

  const stopsMap = await fetchStopsForPackages(pkgRes.rows.map((r) => r.id));
  return pkgRes.rows.map((row) => mapPackageRow(row, stopsMap.get(row.id) ?? []));
}

export async function findTourPackageBySlug(
  agencyId: string,
  slug: string,
  publishedOnly: boolean
): Promise<TourPackageDto | null> {
  const res = await query<TourPackageRow>(
    `SELECT ${TOUR_PACKAGE_COLUMNS}
     FROM tour_packages
     WHERE agency_id = $1
       AND slug = $2
       ${publishedOnly ? 'AND is_published = TRUE' : ''}
     LIMIT 1`,
    [agencyId, slug]
  );
  const row = res.rows[0];
  if (!row) return null;
  const stopsMap = await fetchStopsForPackages([row.id]);
  return mapPackageRow(row, stopsMap.get(row.id) ?? []);
}

export async function findTourPackageById(
  agencyId: string,
  id: string
): Promise<TourPackageDto | null> {
  const res = await query<TourPackageRow>(
    `SELECT ${TOUR_PACKAGE_COLUMNS}
     FROM tour_packages
     WHERE agency_id = $1 AND id = $2
     LIMIT 1`,
    [agencyId, id]
  );
  const row = res.rows[0];
  if (!row) return null;
  const stopsMap = await fetchStopsForPackages([row.id]);
  return mapPackageRow(row, stopsMap.get(row.id) ?? []);
}

export async function createTourPackage(
  agencyId: string,
  input: CreateTourPackageInput
): Promise<TourPackageDto> {
  return withTransaction(async (client) => {
    const pkgRes = await client.query<TourPackageRow>(
      `INSERT INTO tour_packages (
         agency_id, title, slug, category,
         duration_days, duration_nights, starting_price, original_price,
         summary, description, inclusions, exclusions,
         cover_image_url, gallery, is_featured, is_published
       )
       VALUES (
         $1, $2, $3, $4,
         $5, $6, $7, $8,
         $9, $10, $11::jsonb, $12::jsonb,
         $13, $14::jsonb, $15, $16
       )
       RETURNING ${TOUR_PACKAGE_COLUMNS}`,
      [
        agencyId,
        input.title,
        input.slug,
        input.category,
        input.durationDays,
        input.durationNights,
        input.startingPrice,
        input.originalPrice ?? null,
        input.summary,
        input.description,
        JSON.stringify(input.inclusions),
        JSON.stringify(input.exclusions),
        input.coverImageUrl ?? null,
        JSON.stringify(input.gallery),
        input.isFeatured,
        input.isPublished,
      ]
    );

    const row = pkgRes.rows[0];
    if (!row) {
      throw new Error('Failed to create tour package');
    }

    for (const stop of input.stops) {
      await client.query(
        `INSERT INTO tour_package_destinations (
           package_id, destination_id, day_number, stop_order, notes
         )
         VALUES ($1, $2, $3, $4, $5)`,
        [row.id, stop.destinationId, stop.dayNumber, stop.stopOrder, stop.notes ?? null]
      );
    }

    const stopsMap = await fetchStopsForPackages([row.id], client);
    return mapPackageRow(row, stopsMap.get(row.id) ?? []);
  });
}

export async function updateTourPackage(
  agencyId: string,
  id: string,
  input: UpdateTourPackageInput
): Promise<TourPackageDto | null> {
  return withTransaction(async (client) => {
    const sets: string[] = [];
    const params: unknown[] = [agencyId, id];

    const addField = (column: string, value: unknown, cast = '') => {
      params.push(value);
      sets.push(`${column} = $${params.length}${cast}`);
    };

    if (input.title !== undefined) addField('title', input.title);
    if (input.slug !== undefined) addField('slug', input.slug);
    if (input.category !== undefined) addField('category', input.category);
    if (input.durationDays !== undefined) addField('duration_days', input.durationDays);
    if (input.durationNights !== undefined)
      addField('duration_nights', input.durationNights);
    if (input.startingPrice !== undefined)
      addField('starting_price', input.startingPrice);
    if (input.originalPrice !== undefined)
      addField('original_price', input.originalPrice);
    if (input.summary !== undefined) addField('summary', input.summary);
    if (input.description !== undefined) addField('description', input.description);
    if (input.inclusions !== undefined)
      addField('inclusions', JSON.stringify(input.inclusions), '::jsonb');
    if (input.exclusions !== undefined)
      addField('exclusions', JSON.stringify(input.exclusions), '::jsonb');
    if (input.coverImageUrl !== undefined)
      addField('cover_image_url', input.coverImageUrl);
    if (input.gallery !== undefined)
      addField('gallery', JSON.stringify(input.gallery), '::jsonb');
    if (input.isFeatured !== undefined) addField('is_featured', input.isFeatured);
    if (input.isPublished !== undefined) addField('is_published', input.isPublished);

    let row: TourPackageRow | undefined;
    if (sets.length > 0) {
      const updateRes = await client.query<TourPackageRow>(
        `UPDATE tour_packages
         SET ${sets.join(', ')}
         WHERE agency_id = $1 AND id = $2
         RETURNING ${TOUR_PACKAGE_COLUMNS}`,
        params
      );
      row = updateRes.rows[0];
    } else {
      const existingRes = await client.query<TourPackageRow>(
        `SELECT ${TOUR_PACKAGE_COLUMNS}
         FROM tour_packages
         WHERE agency_id = $1 AND id = $2
         LIMIT 1`,
        [agencyId, id]
      );
      row = existingRes.rows[0];
    }

    if (!row) {
      return null;
    }

    if (input.stops !== undefined) {
      await client.query(
        `DELETE FROM tour_package_destinations WHERE package_id = $1`,
        [id]
      );

      for (const stop of input.stops) {
        await client.query(
          `INSERT INTO tour_package_destinations (
             package_id, destination_id, day_number, stop_order, notes
           )
           VALUES ($1, $2, $3, $4, $5)`,
          [id, stop.destinationId, stop.dayNumber, stop.stopOrder, stop.notes ?? null]
        );
      }
    }

    const stopsMap = await fetchStopsForPackages([id], client);
    return mapPackageRow(row, stopsMap.get(id) ?? []);
  });
}

export async function deleteTourPackage(
  agencyId: string,
  id: string
): Promise<boolean> {
  const res = await query<{ id: string }>(
    `DELETE FROM tour_packages
     WHERE agency_id = $1 AND id = $2
     RETURNING id`,
    [agencyId, id]
  );
  return (res.rowCount ?? 0) > 0;
}

export async function recordCatalogAuditLog(params: {
  agencyId: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}): Promise<void> {
  await query(
    `INSERT INTO audit_logs (
       agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address
     )
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)`,
    [
      params.agencyId,
      params.userId,
      params.action,
      params.entityType,
      params.entityId,
      JSON.stringify(params.metadata ?? {}),
      params.ipAddress ?? null,
    ]
  );
}
