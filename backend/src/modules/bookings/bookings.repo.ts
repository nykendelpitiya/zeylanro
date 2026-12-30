import type {
  BookingDto,
  BookingLifecycleStatus,
  DriverAvailabilityItemDto,
  GuideAvailabilityItemDto,
  ResourceAvailabilityDto,
  VehicleAvailabilityItemDto,
} from '@zeylanro/shared';
import { query, withTransaction } from '../../config/db';
import { AppError } from '../../middlewares/error.middleware';
import { upsertCustomerNonDestructive } from '../crm/crm.repo';
import {
  cancelQueuedBookingReminders,
  enqueueTripReminderIfFuture,
} from '../notifications/notifications.repo';

interface BookingJoinRow {
  id: string;
  agency_id: string;
  inquiry_id: string | null;
  quotation_id: string | null;
  booking_reference: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string | null;
  customer_country: string | null;
  tour_title: string;
  route_stops: unknown;
  start_date: Date | string;
  end_date: Date | string;
  adults: number;
  children: number;
  large_bags: number;
  medium_bags: number;
  cabin_bags: number;
  agreed_amount: string | number;
  currency: string;
  status: BookingLifecycleStatus;
  operational_notes: string | null;
  created_at: Date | string;
  updated_at: Date | string;
  // Active assignment joined fields
  a_id: string | null;
  a_start_date: Date | string | null;
  a_end_date: Date | string | null;
  a_is_active: boolean | null;
  v_id: string | null;
  v_name: string | null;
  v_make: string | null;
  v_model: string | null;
  v_reg: string | null;
  d_id: string | null;
  d_name: string | null;
  d_phone: string | null;
  d_exp: number | null;
  d_photo: string | null;
  g_id: string | null;
  g_name: string | null;
  g_phone: string | null;
  g_langs: unknown;
  g_photo: string | null;
}

export interface QuotationForConversionRow {
  quotation_id: string;
  inquiry_id: string;
  title: string;
  total_amount: string | number;
  currency: string;
  vehicle_id: string | null;
  driver_id: string | null;
  guide_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string | null;
  customer_country: string | null;
  route_stops: unknown;
  adults: number;
  children: number;
  large_bags: number;
  medium_bags: number;
  cabin_bags: number;
}

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((v): v is string => typeof v === 'string');
}

function toIso(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : String(val);
}

function toDateOnly(val: Date | string): string {
  if (val instanceof Date) {
    const y = val.getUTCFullYear();
    const m = String(val.getUTCMonth() + 1).padStart(2, '0');
    const d = String(val.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return String(val).slice(0, 10);
}

function mapBookingRow(row: BookingJoinRow): BookingDto {
  return {
    id: row.id,
    agencyId: row.agency_id,
    inquiryId: row.inquiry_id,
    quotationId: row.quotation_id,
    bookingReference: row.booking_reference,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerWhatsapp: row.customer_whatsapp,
    customerCountry: row.customer_country,
    tourTitle: row.tour_title,
    routeStops: toStringArray(row.route_stops),
    startDate: toDateOnly(row.start_date),
    endDate: toDateOnly(row.end_date),
    adults: row.adults,
    children: row.children,
    largeBags: row.large_bags,
    mediumBags: row.medium_bags,
    cabinBags: row.cabin_bags,
    agreedAmount: Number(row.agreed_amount),
    currency: row.currency,
    status: row.status,
    operationalNotes: row.operational_notes,
    assignment: row.a_id
      ? {
          id: row.a_id,
          startDate: toDateOnly(row.a_start_date!),
          endDate: toDateOnly(row.a_end_date!),
          isActive: Boolean(row.a_is_active),
          vehicle: row.v_id
            ? {
                id: row.v_id,
                name: row.v_name ?? '',
                make: row.v_make ?? '',
                model: row.v_model ?? '',
                registrationNumber: row.v_reg ?? '',
              }
            : null,
          driver: row.d_id
            ? {
                id: row.d_id,
                fullName: row.d_name ?? '',
                phone: row.d_phone ?? '',
                experienceYears: row.d_exp ?? 0,
                photoUrl: row.d_photo ?? null,
              }
            : null,
          guide: row.g_id
            ? {
                id: row.g_id,
                fullName: row.g_name ?? '',
                phone: row.g_phone ?? '',
                languages: toStringArray(row.g_langs),
                photoUrl: row.g_photo ?? null,
              }
            : null,
        }
      : null,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

const BOOKING_SELECT_SQL = `
  SELECT b.id, b.agency_id, b.inquiry_id, b.quotation_id, b.booking_reference,
         b.customer_name, b.customer_email, b.customer_whatsapp, b.customer_country,
         b.tour_title, b.route_stops, b.start_date, b.end_date,
         b.adults, b.children, b.large_bags, b.medium_bags, b.cabin_bags,
         b.agreed_amount, b.currency, b.status, b.operational_notes,
         b.created_at, b.updated_at,
         a.id AS a_id, a.start_date AS a_start_date, a.end_date AS a_end_date, a.is_active AS a_is_active,
         v.id AS v_id, v.name AS v_name, v.make AS v_make, v.model AS v_model, v.registration_number AS v_reg,
         d.id AS d_id, d.full_name AS d_name, d.phone AS d_phone, d.experience_years AS d_exp, d.photo_url AS d_photo,
         g.id AS g_id, g.full_name AS g_name, g.phone AS g_phone, g.languages AS g_langs, g.photo_url AS g_photo
  FROM bookings b
  LEFT JOIN LATERAL (
    SELECT id, vehicle_id, driver_id, guide_id, start_date, end_date, is_active
    FROM booking_resource_assignments
    WHERE booking_id = b.id
    ORDER BY is_active DESC, created_at DESC
    LIMIT 1
  ) a ON TRUE
  LEFT JOIN vehicles v ON v.id = a.vehicle_id
  LEFT JOIN drivers d ON d.id = a.driver_id
  LEFT JOIN tour_guides g ON g.id = a.guide_id
`;

function handleExclusionError(err: unknown): never {
  const pgErr = err as { code?: string; constraint?: string } | null;
  if (pgErr?.code === '23P01') {
    if (pgErr.constraint === 'excl_booking_vehicle_overlap') {
      throw new AppError(
        'This vehicle is already assigned to another active tour on overlapping dates.',
        409,
        'VEHICLE_CONFLICT'
      );
    }
    if (pgErr.constraint === 'excl_booking_driver_overlap') {
      throw new AppError(
        'This driver is already assigned to another active tour on overlapping dates.',
        409,
        'DRIVER_CONFLICT'
      );
    }
    if (pgErr.constraint === 'excl_booking_guide_overlap') {
      throw new AppError(
        'This tour guide is already assigned to another active tour on overlapping dates.',
        409,
        'GUIDE_CONFLICT'
      );
    }
    throw new AppError(
      'Selected vehicle, driver, or guide is already booked on overlapping dates.',
      409,
      'RESOURCE_CONFLICT'
    );
  }
  if (pgErr?.code === '23505' && pgErr.constraint?.includes('quotation_id')) {
    throw new AppError(
      'This quotation has already been converted into a confirmed booking.',
      409,
      'ALREADY_CONVERTED'
    );
  }
  throw err;
}

export async function bookingReferenceExists(
  agencyId: string,
  refCode: string
): Promise<boolean> {
  const res = await query<{ exists: boolean }>(
    `SELECT EXISTS(
       SELECT 1 FROM bookings WHERE agency_id = $1 AND booking_reference = $2
     ) AS exists`,
    [agencyId, refCode]
  );
  return Boolean(res.rows[0]?.exists);
}

export async function findQuotationForConversion(
  agencyId: string,
  quotationId: string
): Promise<QuotationForConversionRow | null> {
  const res = await query<QuotationForConversionRow>(
    `SELECT q.id AS quotation_id, q.inquiry_id, q.title, q.total_amount, q.currency,
            q.vehicle_id, q.driver_id, q.guide_id,
            i.full_name AS customer_name, i.email AS customer_email,
            i.whatsapp AS customer_whatsapp, i.country AS customer_country,
            i.route_stops, i.adults, i.children, i.large_bags, i.medium_bags, i.cabin_bags
     FROM quotations q
     INNER JOIN inquiries i ON i.id = q.inquiry_id
     WHERE q.agency_id = $1 AND q.id = $2
     LIMIT 1`,
    [agencyId, quotationId]
  );
  return res.rows[0] ?? null;
}

export async function findAdminBookings(
  agencyId: string,
  status?: string
): Promise<BookingDto[]> {
  const params: unknown[] = [agencyId];
  let where = 'WHERE b.agency_id = $1';
  if (status && status !== 'ALL') {
    params.push(status);
    where += ` AND b.status = $${params.length}::booking_status`;
  }

  const res = await query<BookingJoinRow>(
    `${BOOKING_SELECT_SQL}
     ${where}
     ORDER BY b.start_date ASC, b.created_at DESC
     LIMIT 200`,
    params
  );

  return res.rows.map(mapBookingRow);
}

export async function findAdminBookingById(
  agencyId: string,
  bookingId: string
): Promise<BookingDto | null> {
  const res = await query<BookingJoinRow>(
    `${BOOKING_SELECT_SQL}
     WHERE b.agency_id = $1 AND b.id = $2
     LIMIT 1`,
    [agencyId, bookingId]
  );
  const row = res.rows[0];
  return row ? mapBookingRow(row) : null;
}

export async function checkVehicleMaintenanceConflict(
  vehicleId: string,
  startDate: string,
  endDate: string
): Promise<{ startDate: string; endDate: string; reason: string } | null> {
  const res = await query<{ start_date: Date | string; end_date: Date | string; reason: string }>(
    `SELECT start_date, end_date, reason
     FROM vehicle_maintenance_blocks
     WHERE vehicle_id = $1
       AND start_date <= $3::date
       AND end_date >= $2::date
     LIMIT 1`,
    [vehicleId, startDate, endDate]
  );
  const row = res.rows[0];
  if (!row) return null;
  return {
    startDate: toDateOnly(row.start_date),
    endDate: toDateOnly(row.end_date),
    reason: row.reason,
  };
}

export async function createBookingFromQuotationTransaction(params: {
  agencyId: string;
  actorUserId: string;
  bookingReference: string;
  quotation: QuotationForConversionRow;
  startDate: string;
  endDate: string;
  vehicleId: string | null;
  driverId: string | null;
  guideId: string | null;
  operationalNotes: string | null;
}): Promise<string> {
  try {
    return await withTransaction(async (client) => {
      const customerId = await upsertCustomerNonDestructive(client, {
        agencyId: params.agencyId,
        fullName: params.quotation.customer_name,
        email: params.quotation.customer_email,
        whatsappNumber: params.quotation.customer_whatsapp,
        country: params.quotation.customer_country,
      });

      const bRes = await client.query<{ id: string }>(
        `INSERT INTO bookings (
           agency_id, customer_id, inquiry_id, quotation_id, booking_reference,
           customer_name, customer_email, customer_whatsapp, customer_country,
           tour_title, route_stops, start_date, end_date,
           adults, children, large_bags, medium_bags, cabin_bags,
           agreed_amount, currency, status, assigned_staff_id, operational_notes
         ) VALUES (
           $1, $2, $3, $4, $5,
           $6, $7, $8, $9,
           $10, $11::jsonb, $12::date, $13::date,
           $14, $15, $16, $17, $18,
           $19, $20, 'CONFIRMED'::booking_status, $21, $22
         )
         RETURNING id`,
        [
          params.agencyId,
          customerId,
          params.quotation.inquiry_id,
          params.quotation.quotation_id,
          params.bookingReference,
          params.quotation.customer_name,
          params.quotation.customer_email.trim().toLowerCase(),
          params.quotation.customer_whatsapp,
          params.quotation.customer_country,
          params.quotation.title,
          JSON.stringify(toStringArray(params.quotation.route_stops)),
          params.startDate,
          params.endDate,
          params.quotation.adults,
          params.quotation.children,
          params.quotation.large_bags,
          params.quotation.medium_bags,
          params.quotation.cabin_bags,
          Number(params.quotation.total_amount),
          params.quotation.currency,
          params.actorUserId,
          params.operationalNotes,
        ]
      );

      const bookingId = bRes.rows[0]!.id;

      // Insert active conflict-checked resource assignment if any resource is chosen
      if (params.vehicleId || params.driverId || params.guideId) {
        await client.query(
          `INSERT INTO booking_resource_assignments (
             agency_id, booking_id, vehicle_id, driver_id, guide_id, start_date, end_date, is_active
           ) VALUES (
             $1, $2, $3::uuid, $4::uuid, $5::uuid, $6::date, $7::date, TRUE
           )`,
          [
            params.agencyId,
            bookingId,
            params.vehicleId,
            params.driverId,
            params.guideId,
            params.startDate,
            params.endDate,
          ]
        );
      }

      // Mark quotation ACCEPTED & inquiry CONVERTED
      await client.query(
        `UPDATE quotations SET status = 'ACCEPTED'::quotation_status WHERE id = $1 AND agency_id = $2`,
        [params.quotation.quotation_id, params.agencyId]
      );
      await client.query(
        `UPDATE inquiries SET status = 'CONVERTED'::request_status WHERE id = $1 AND agency_id = $2`,
        [params.quotation.inquiry_id, params.agencyId]
      );

      // Audit log
      await client.query(
        `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata)
         VALUES ($1, $2, 'BOOKING_CREATED', 'booking', $3, $4::jsonb)`,
        [
          params.agencyId,
          params.actorUserId,
          bookingId,
          JSON.stringify({
            bookingReference: params.bookingReference,
            quotationId: params.quotation.quotation_id,
            startDate: params.startDate,
            endDate: params.endDate,
          }),
        ]
      );

      return bookingId;
    });
  } catch (err) {
    handleExclusionError(err);
  }
}

export async function updateBookingStatusTransaction(params: {
  agencyId: string;
  actorUserId: string;
  bookingId: string;
  status: BookingLifecycleStatus;
  operationalNotes?: string | null;
}): Promise<boolean> {
  return withTransaction(async (client) => {
    const res = await client.query(
      `UPDATE bookings
       SET status = $3::booking_status,
           operational_notes = COALESCE($4, operational_notes)
       WHERE agency_id = $1 AND id = $2
       RETURNING id`,
      [params.agencyId, params.bookingId, params.status, params.operationalNotes ?? null]
    );
    if ((res.rowCount ?? 0) === 0) return false;

    // Release active resource locks when booking is CANCELLED or COMPLETED
    if (params.status === 'CANCELLED' || params.status === 'COMPLETED') {
      await client.query(
        `UPDATE booking_resource_assignments
         SET is_active = FALSE
         WHERE agency_id = $1 AND booking_id = $2 AND is_active = TRUE`,
        [params.agencyId, params.bookingId]
      );
    }

    // Cancel any queued trip reminders immediately inside the cancellation transaction
    if (params.status === 'CANCELLED') {
      await cancelQueuedBookingReminders(client, params.bookingId, 'Booking cancelled');
    }

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata)
       VALUES ($1, $2, 'BOOKING_STATUS_UPDATED', 'booking', $3, $4::jsonb)`,
      [params.agencyId, params.actorUserId, params.bookingId, JSON.stringify({ status: params.status })]
    );

    return true;
  });
}

export async function reassignBookingResourcesTransaction(params: {
  agencyId: string;
  actorUserId: string;
  bookingId: string;
  startDate: string;
  endDate: string;
  vehicleId: string | null;
  driverId: string | null;
  guideId: string | null;
}): Promise<void> {
  try {
    await withTransaction(async (client) => {
      // Inspect previous start_date to detect reschedule
      const prevRes = await client.query<{
        start_date: Date | string;
        booking_reference: string;
        customer_name: string;
        customer_email: string;
        tour_title: string;
      }>(
        `SELECT start_date, booking_reference, customer_name, customer_email, tour_title
         FROM bookings
         WHERE agency_id = $1 AND id = $2
         FOR UPDATE`,
        [params.agencyId, params.bookingId]
      );
      const prev = prevRes.rows[0];
      const prevStartDate = prev ? toDateOnly(prev.start_date) : null;

      // Update booking dates if changed
      await client.query(
        `UPDATE bookings
         SET start_date = $3::date, end_date = $4::date
         WHERE agency_id = $1 AND id = $2`,
        [params.agencyId, params.bookingId, params.startDate, params.endDate]
      );

      // Deactivate previous assignment so the new one can be cleanly validated
      await client.query(
        `UPDATE booking_resource_assignments
         SET is_active = FALSE
         WHERE agency_id = $1 AND booking_id = $2 AND is_active = TRUE`,
        [params.agencyId, params.bookingId]
      );

      if (params.vehicleId || params.driverId || params.guideId) {
        await client.query(
          `INSERT INTO booking_resource_assignments (
             agency_id, booking_id, vehicle_id, driver_id, guide_id, start_date, end_date, is_active
           ) VALUES (
             $1, $2, $3::uuid, $4::uuid, $5::uuid, $6::date, $7::date, TRUE
           )`,
          [
            params.agencyId,
            params.bookingId,
            params.vehicleId,
            params.driverId,
            params.guideId,
            params.startDate,
            params.endDate,
          ]
        );
      }

      // If start_date changed (rescheduled), cancel stale queued reminders and schedule a fresh one
      if (prev && prevStartDate && prevStartDate !== params.startDate) {
        await cancelQueuedBookingReminders(client, params.bookingId, 'Booking rescheduled');

        const detailsRes = await client.query<{
          v_label: string | null;
          d_label: string | null;
          d_phone: string | null;
          g_label: string | null;
        }>(
          `SELECT
             CASE WHEN v.id IS NOT NULL THEN v.name || ' (' || v.make || ' ' || v.model || ' · ' || v.registration_number || ')' ELSE NULL END AS v_label,
             CASE WHEN d.id IS NOT NULL THEN d.full_name || ' (' || d.experience_years || '+ yrs exp)' ELSE NULL END AS d_label,
             d.phone AS d_phone,
             g.full_name AS g_label
           FROM booking_resource_assignments a
           LEFT JOIN vehicles v ON v.id = a.vehicle_id
           LEFT JOIN drivers d ON d.id = a.driver_id
           LEFT JOIN tour_guides g ON g.id = a.guide_id
           WHERE a.booking_id = $1 AND a.is_active = TRUE
           LIMIT 1`,
          [params.bookingId]
        );
        const det = detailsRes.rows[0];
        await enqueueTripReminderIfFuture(client, {
          agencyId: params.agencyId,
          bookingId: params.bookingId,
          recipientEmail: prev.customer_email,
          bookingReference: prev.booking_reference,
          touristName: prev.customer_name,
          tourTitle: prev.tour_title,
          startDate: params.startDate,
          endDate: params.endDate,
          vehicleLabel: det?.v_label ?? null,
          driverLabel: det?.d_label ?? null,
          driverPhone: det?.d_phone ?? null,
          guideLabel: det?.g_label ?? null,
        });
      }

      await client.query(
        `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata)
         VALUES ($1, $2, 'BOOKING_RESOURCES_ASSIGNED', 'booking', $3, $4::jsonb)`,
        [
          params.agencyId,
          params.actorUserId,
          params.bookingId,
          JSON.stringify({
            vehicleId: params.vehicleId,
            driverId: params.driverId,
            guideId: params.guideId,
          }),
        ]
      );
    });
  } catch (err) {
    handleExclusionError(err);
  }
}

export async function findLiveResourceAvailability(
  agencyId: string,
  startDate: string,
  endDate: string,
  excludeBookingId?: string
): Promise<ResourceAvailabilityDto> {
  const [vehiclesRes, driversRes, guidesRes, activeAssignmentsRes, maintenanceRes] =
    await Promise.all([
      query<{
        id: string;
        name: string;
        make: string;
        model: string;
        registration_number: string;
        category: string;
        passenger_capacity: number;
      }>(
        `SELECT id, name, make, model, registration_number, category, passenger_capacity
         FROM vehicles
         WHERE agency_id = $1 AND status = 'AVAILABLE'
         ORDER BY passenger_capacity ASC, name ASC`,
        [agencyId]
      ),
      query<{
        id: string;
        full_name: string;
        phone: string;
        experience_years: number;
        photo_url: string | null;
      }>(
        `SELECT id, full_name, phone, experience_years, photo_url
         FROM drivers
         WHERE agency_id = $1 AND status = 'ACTIVE'
         ORDER BY full_name ASC`,
        [agencyId]
      ),
      query<{
        id: string;
        full_name: string;
        phone: string;
        languages: unknown;
        photo_url: string | null;
      }>(
        `SELECT id, full_name, phone, languages, photo_url
         FROM tour_guides
         WHERE agency_id = $1 AND status = 'ACTIVE'
         ORDER BY full_name ASC`,
        [agencyId]
      ),
      query<{
        booking_id: string;
        booking_reference: string;
        tour_title: string;
        vehicle_id: string | null;
        vehicle_name: string | null;
        driver_id: string | null;
        guide_id: string | null;
        start_date: Date | string;
        end_date: Date | string;
      }>(
        `SELECT a.booking_id, b.booking_reference, b.tour_title,
                a.vehicle_id, v.name AS vehicle_name, a.driver_id, a.guide_id,
                a.start_date, a.end_date
         FROM booking_resource_assignments a
         INNER JOIN bookings b ON b.id = a.booking_id
         LEFT JOIN vehicles v ON v.id = a.vehicle_id
         WHERE a.agency_id = $1
           AND a.is_active = TRUE
           AND a.start_date <= $3::date
           AND a.end_date >= $2::date
           AND ($4::uuid IS NULL OR a.booking_id <> $4::uuid)`,
        [agencyId, startDate, endDate, excludeBookingId ?? null]
      ),
      query<{
        vehicle_id: string;
        start_date: Date | string;
        end_date: Date | string;
        reason: string;
      }>(
        `SELECT m.vehicle_id, m.start_date, m.end_date, m.reason
         FROM vehicle_maintenance_blocks m
         INNER JOIN vehicles v ON v.id = m.vehicle_id
         WHERE v.agency_id = $1
           AND m.start_date <= $3::date
           AND m.end_date >= $2::date`,
        [agencyId, startDate, endDate]
      ),
    ]);

  const vehicleBookingMap = new Map<string, VehicleAvailabilityItemDto['conflict']>();
  const driverBookingMap = new Map<string, DriverAvailabilityItemDto['conflict']>();
  const guideBookingMap = new Map<string, GuideAvailabilityItemDto['conflict']>();

  for (const row of activeAssignmentsRes.rows) {
    const conflictBase = {
      type: 'BOOKING' as const,
      reference: row.booking_reference,
      title: row.tour_title,
      startDate: toDateOnly(row.start_date),
      endDate: toDateOnly(row.end_date),
      pairedVehicleName: row.vehicle_name,
    };
    if (row.vehicle_id && !vehicleBookingMap.has(row.vehicle_id)) {
      vehicleBookingMap.set(row.vehicle_id, conflictBase);
    }
    if (row.driver_id && !driverBookingMap.has(row.driver_id)) {
      driverBookingMap.set(row.driver_id, conflictBase);
    }
    if (row.guide_id && !guideBookingMap.has(row.guide_id)) {
      guideBookingMap.set(row.guide_id, conflictBase);
    }
  }

  for (const m of maintenanceRes.rows) {
    if (!vehicleBookingMap.has(m.vehicle_id)) {
      vehicleBookingMap.set(m.vehicle_id, {
        type: 'MAINTENANCE',
        reference: 'SERVICE',
        title: m.reason,
        startDate: toDateOnly(m.start_date),
        endDate: toDateOnly(m.end_date),
      });
    }
  }

  return {
    startDate,
    endDate,
    vehicles: vehiclesRes.rows.map((v) => {
      const conflict = vehicleBookingMap.get(v.id) ?? null;
      return {
        id: v.id,
        name: v.name,
        make: v.make,
        model: v.model,
        registrationNumber: v.registration_number,
        category: v.category,
        passengerCapacity: v.passenger_capacity,
        available: !conflict,
        conflict,
      };
    }),
    drivers: driversRes.rows.map((d) => {
      const conflict = driverBookingMap.get(d.id) ?? null;
      return {
        id: d.id,
        fullName: d.full_name,
        phone: d.phone,
        experienceYears: d.experience_years,
        photoUrl: d.photo_url,
        available: !conflict,
        conflict,
      };
    }),
    guides: guidesRes.rows.map((g) => {
      const conflict = guideBookingMap.get(g.id) ?? null;
      return {
        id: g.id,
        fullName: g.full_name,
        phone: g.phone,
        languages: toStringArray(g.languages),
        photoUrl: g.photo_url,
        available: !conflict,
        conflict,
      };
    }),
  };
}
