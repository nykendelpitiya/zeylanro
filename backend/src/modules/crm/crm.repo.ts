import type { PoolClient } from 'pg';
import type {
  CreateCustomerInput,
  CustomerBookingHistoryItemDto,
  CustomerDirectoryItemDto,
  CustomerDirectoryResponseDto,
  CustomerInquiryHistoryItemDto,
  CustomerProfile360Dto,
  CustomerQuotationHistoryItemDto,
  CustomerTimelineEventDto,
  TravelerType,
  UpdateCustomerInput,
} from '@zeylanro/shared';
import { query, withTransaction } from '../../config/db';
import { AppError } from '../../middlewares/error.middleware';

interface CustomerDirectoryRow {
  id: string;
  full_name: string;
  email: string;
  whatsapp_number: string | null;
  country: string | null;
  traveler_type: TravelerType;
  internal_notes: string | null;
  total_inquiries: string | number;
  confirmed_bookings: string | number;
  total_lifetime_spend: string | number;
  currency: string | null;
  last_activity_at: Date | string;
  created_at: Date | string;
  updated_at: Date | string;
  total_count?: string | number;
}

interface Customer360Row extends CustomerDirectoryRow {
  inquiries_json: unknown;
  quotations_json: unknown;
  bookings_json: unknown;
}

function toIso(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : new Date(val).toISOString();
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function mapDirectoryRow(row: CustomerDirectoryRow): CustomerDirectoryItemDto {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    whatsappNumber: row.whatsapp_number,
    country: row.country,
    travelerType: row.traveler_type,
    internalNotes: row.internal_notes,
    totalInquiries: Number(row.total_inquiries ?? 0),
    confirmedBookings: Number(row.confirmed_bookings ?? 0),
    totalLifetimeSpend: Number(row.total_lifetime_spend ?? 0),
    currency: row.currency || 'USD',
    lastActivityAt: toIso(row.last_activity_at || row.created_at),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

/**
 * Non-destructive customer upsert used when recording new inquiries or bookings.
 * Refreshes contact details without ever overwriting existing staff internal_notes.
 */
export async function upsertCustomerNonDestructive(
  client: PoolClient,
  params: {
    agencyId: string;
    fullName: string;
    email: string;
    whatsappNumber?: string | null;
    country?: string | null;
    travelerType?: TravelerType;
  }
): Promise<string> {
  const cleanEmail = normalizeEmail(params.email);
  const res = await client.query<{ id: string }>(
    `INSERT INTO customers (
       agency_id, full_name, email, whatsapp_number, country, traveler_type
     ) VALUES (
       $1, $2, $3, $4, $5, $6::traveler_type
     )
     ON CONFLICT (agency_id, LOWER(email)) DO UPDATE SET
       full_name = COALESCE(NULLIF(TRIM(EXCLUDED.full_name), ''), customers.full_name),
       whatsapp_number = COALESCE(NULLIF(TRIM(EXCLUDED.whatsapp_number), ''), customers.whatsapp_number),
       country = COALESCE(NULLIF(TRIM(EXCLUDED.country), ''), customers.country),
       updated_at = NOW()
     RETURNING id`,
    [
      params.agencyId,
      params.fullName.trim(),
      cleanEmail,
      params.whatsappNumber?.trim() || null,
      params.country?.trim() || null,
      params.travelerType ?? 'FOREIGN_NATIONAL',
    ]
  );

  return res.rows[0]!.id;
}

/**
 * Parameterized ILIKE search across full_name, email, and whatsapp_number
 * with LIMIT / OFFSET pagination and aggregated lifetime metrics.
 */
export async function findCustomerDirectory(
  agencyId: string,
  filters: { search?: string; limit: number; offset: number }
): Promise<CustomerDirectoryResponseDto> {
  const params: unknown[] = [agencyId];
  let searchWhere = '';

  const trimmed = filters.search?.trim();
  if (trimmed) {
    params.push(`%${trimmed}%`);
    const idx = params.length;
    searchWhere = `AND (
      c.full_name ILIKE $${idx}
      OR c.email ILIKE $${idx}
      OR COALESCE(c.whatsapp_number, '') ILIKE $${idx}
      OR COALESCE(c.country, '') ILIKE $${idx}
    )`;
  }

  params.push(filters.limit, filters.offset);
  const limitIdx = params.length - 1;
  const offsetIdx = params.length;

  const res = await query<CustomerDirectoryRow>(
    `WITH customer_metrics AS (
       SELECT
         c.id,
         c.full_name,
         c.email,
         c.whatsapp_number,
         c.country,
         c.traveler_type,
         c.internal_notes,
         c.created_at,
         c.updated_at,
         COALESCE(inq.cnt, 0) AS total_inquiries,
         COALESCE(bk.confirmed_cnt, 0) AS confirmed_bookings,
         COALESCE(bk.lifetime_spend, 0) AS total_lifetime_spend,
         COALESCE(bk.primary_currency, 'USD') AS currency,
         GREATEST(
           c.created_at,
           COALESCE(inq.last_at, c.created_at),
           COALESCE(bk.last_at, c.created_at)
         ) AS last_activity_at
       FROM customers c
       LEFT JOIN LATERAL (
         SELECT COUNT(*)::int AS cnt, MAX(created_at) AS last_at
         FROM inquiries i
         WHERE i.agency_id = c.agency_id
           AND (i.customer_id = c.id OR LOWER(i.email) = LOWER(c.email))
       ) inq ON TRUE
       LEFT JOIN LATERAL (
         SELECT
           COUNT(*) FILTER (WHERE status <> 'CANCELLED'::booking_status)::int AS confirmed_cnt,
           COALESCE(SUM(agreed_amount) FILTER (WHERE status = 'COMPLETED'::booking_status), 0) AS lifetime_spend,
           MAX(currency) AS primary_currency,
           MAX(created_at) AS last_at
         FROM bookings b
         WHERE b.agency_id = c.agency_id
           AND (b.customer_id = c.id OR LOWER(b.customer_email) = LOWER(c.email))
       ) bk ON TRUE
       WHERE c.agency_id = $1
       ${searchWhere}
     )
     SELECT
       id, full_name, email, whatsapp_number, country, traveler_type,
       internal_notes, total_inquiries, confirmed_bookings, total_lifetime_spend,
       currency, last_activity_at, created_at, updated_at,
       COUNT(*) OVER() AS total_count
     FROM customer_metrics
     ORDER BY last_activity_at DESC, created_at DESC
     LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    params
  );

  const total = res.rows.length > 0 ? Number(res.rows[0]!.total_count ?? 0) : 0;

  return {
    items: res.rows.map(mapDirectoryRow),
    total,
    limit: filters.limit,
    offset: filters.offset,
  };
}

/**
 * Single-Query Customer 360° View (avoids N+1 queries via CTEs + json_agg).
 * Returns profile, computed lifetime metrics, inquiries, quotations, bookings, and sorted timeline.
 */
export async function findCustomer360ById(
  agencyId: string,
  customerId: string
): Promise<CustomerProfile360Dto | null> {
  const res = await query<Customer360Row>(
    `WITH target_customer AS (
       SELECT id, agency_id, full_name, email, whatsapp_number, country,
              traveler_type, internal_notes, created_at, updated_at
       FROM customers
       WHERE id = $1 AND agency_id = $2
     ),
     cust_inquiries AS (
       SELECT i.id, i.reference_code, i.inquiry_type, i.package_title, i.route_stops,
              i.start_date, i.end_date, i.status, i.created_at
       FROM inquiries i
       JOIN target_customer tc ON i.agency_id = tc.agency_id
       WHERE i.customer_id = tc.id OR LOWER(i.email) = LOWER(tc.email)
       ORDER BY i.created_at DESC
     ),
     cust_quotations AS (
       SELECT q.id, q.quote_number, q.title, q.total_amount, q.currency, q.status, q.created_at
       FROM quotations q
       JOIN cust_inquiries ci ON q.inquiry_id = ci.id
       WHERE q.agency_id = $2
       ORDER BY q.created_at DESC
     ),
     cust_bookings AS (
       SELECT b.id, b.booking_reference, b.tour_title, b.start_date, b.end_date,
              b.agreed_amount, b.currency, b.status, b.created_at
       FROM bookings b
       JOIN target_customer tc ON b.agency_id = tc.agency_id
       WHERE b.customer_id = tc.id OR LOWER(b.customer_email) = LOWER(tc.email)
       ORDER BY b.created_at DESC
     )
     SELECT
       tc.id,
       tc.full_name,
       tc.email,
       tc.whatsapp_number,
       tc.country,
       tc.traveler_type,
       tc.internal_notes,
       tc.created_at,
       tc.updated_at,
       (SELECT COUNT(*)::int FROM cust_inquiries) AS total_inquiries,
       (SELECT COUNT(*) FILTER (WHERE status <> 'CANCELLED'::booking_status)::int FROM cust_bookings) AS confirmed_bookings,
       (SELECT COALESCE(SUM(agreed_amount) FILTER (WHERE status = 'COMPLETED'::booking_status), 0) FROM cust_bookings) AS total_lifetime_spend,
       COALESCE((SELECT currency FROM cust_bookings LIMIT 1), 'USD') AS currency,
       GREATEST(
         tc.created_at,
         COALESCE((SELECT MAX(created_at) FROM cust_inquiries), tc.created_at),
         COALESCE((SELECT MAX(created_at) FROM cust_quotations), tc.created_at),
         COALESCE((SELECT MAX(created_at) FROM cust_bookings), tc.created_at)
       ) AS last_activity_at,
       COALESCE(
         (SELECT json_agg(
           json_build_object(
             'id', id,
             'referenceCode', reference_code,
             'inquiryType', inquiry_type,
             'packageTitle', package_title,
             'routeStops', COALESCE(route_stops, '[]'::jsonb),
             'startDate', TO_CHAR(start_date, 'YYYY-MM-DD'),
             'endDate', TO_CHAR(end_date, 'YYYY-MM-DD'),
             'status', status,
             'createdAt', created_at
           ) ORDER BY created_at DESC
         ) FROM cust_inquiries),
         '[]'::json
       ) AS inquiries_json,
       COALESCE(
         (SELECT json_agg(
           json_build_object(
             'id', id,
             'quoteNumber', quote_number,
             'title', title,
             'totalAmount', total_amount::float8,
             'currency', currency,
             'status', status,
             'createdAt', created_at
           ) ORDER BY created_at DESC
         ) FROM cust_quotations),
         '[]'::json
       ) AS quotations_json,
       COALESCE(
         (SELECT json_agg(
           json_build_object(
             'id', id,
             'bookingReference', booking_reference,
             'tourTitle', tour_title,
             'startDate', TO_CHAR(start_date, 'YYYY-MM-DD'),
             'endDate', TO_CHAR(end_date, 'YYYY-MM-DD'),
             'agreedAmount', agreed_amount::float8,
             'currency', currency,
             'status', status,
             'createdAt', created_at
           ) ORDER BY created_at DESC
         ) FROM cust_bookings),
         '[]'::json
       ) AS bookings_json
     FROM target_customer tc`,
    [customerId, agencyId]
  );

  const row = res.rows[0];
  if (!row) return null;

  const inquiries = (Array.isArray(row.inquiries_json)
    ? row.inquiries_json
    : []) as CustomerInquiryHistoryItemDto[];
  const quotations = (Array.isArray(row.quotations_json)
    ? row.quotations_json
    : []) as CustomerQuotationHistoryItemDto[];
  const bookings = (Array.isArray(row.bookings_json)
    ? row.bookings_json
    : []) as CustomerBookingHistoryItemDto[];

  const timeline: CustomerTimelineEventDto[] = [
    ...inquiries.map((i) => ({
      type: 'INQUIRY' as const,
      id: i.id,
      reference: i.referenceCode,
      title:
        i.packageTitle ||
        (i.routeStops.length > 0 ? i.routeStops.join(' → ') : 'Travel Inquiry'),
      status: i.status,
      amount: null,
      currency: null,
      createdAt: toIso(i.createdAt),
    })),
    ...quotations.map((q) => ({
      type: 'QUOTATION' as const,
      id: q.id,
      reference: q.quoteNumber,
      title: q.title,
      status: q.status,
      amount: Number(q.totalAmount),
      currency: q.currency,
      createdAt: toIso(q.createdAt),
    })),
    ...bookings.map((b) => ({
      type: 'BOOKING' as const,
      id: b.id,
      reference: b.bookingReference,
      title: b.tourTitle,
      status: b.status,
      amount: Number(b.agreedAmount),
      currency: b.currency,
      createdAt: toIso(b.createdAt),
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    ...mapDirectoryRow(row),
    inquiries: inquiries.map((i) => ({ ...i, createdAt: toIso(i.createdAt) })),
    quotations: quotations.map((q) => ({
      ...q,
      totalAmount: Number(q.totalAmount),
      createdAt: toIso(q.createdAt),
    })),
    bookings: bookings.map((b) => ({
      ...b,
      agreedAmount: Number(b.agreedAmount),
      createdAt: toIso(b.createdAt),
    })),
    timeline,
  };
}

export async function createCustomerByStaff(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  input: CreateCustomerInput;
}): Promise<string> {
  const cleanEmail = normalizeEmail(params.input.email);

  return withTransaction(async (client) => {
    const res = await client.query<{ id: string }>(
      `INSERT INTO customers (
         agency_id, full_name, email, whatsapp_number, country, traveler_type, internal_notes
       ) VALUES (
         $1, $2, $3, $4, $5, $6::traveler_type, $7
       )
       ON CONFLICT (agency_id, LOWER(email)) DO UPDATE SET
         full_name = EXCLUDED.full_name,
         whatsapp_number = COALESCE(NULLIF(TRIM(EXCLUDED.whatsapp_number), ''), customers.whatsapp_number),
         country = COALESCE(NULLIF(TRIM(EXCLUDED.country), ''), customers.country),
         traveler_type = EXCLUDED.traveler_type,
         internal_notes = COALESCE(NULLIF(TRIM(EXCLUDED.internal_notes), ''), customers.internal_notes),
         updated_at = NOW()
       RETURNING id`,
      [
        params.agencyId,
        params.input.fullName.trim(),
        cleanEmail,
        params.input.whatsappNumber?.trim() || null,
        params.input.country?.trim() || null,
        params.input.travelerType,
        params.input.internalNotes?.trim() || null,
      ]
    );

    const customerId = res.rows[0]!.id;

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'CUSTOMER_UPSERTED', 'customer', $3, $4::jsonb, $5)`,
      [
        params.agencyId,
        params.actorUserId,
        customerId,
        JSON.stringify({ email: cleanEmail, travelerType: params.input.travelerType }),
        params.ipAddress,
      ]
    );

    return customerId;
  });
}

export async function updateCustomerByStaff(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  customerId: string;
  input: UpdateCustomerInput;
}): Promise<void> {
  await withTransaction(async (client) => {
    const sets: string[] = [];
    const values: unknown[] = [params.customerId, params.agencyId];

    if (params.input.fullName !== undefined) {
      values.push(params.input.fullName.trim());
      sets.push(`full_name = $${values.length}`);
    }
    if (params.input.whatsappNumber !== undefined) {
      values.push(params.input.whatsappNumber?.trim() || null);
      sets.push(`whatsapp_number = $${values.length}`);
    }
    if (params.input.country !== undefined) {
      values.push(params.input.country?.trim() || null);
      sets.push(`country = $${values.length}`);
    }
    if (params.input.travelerType !== undefined) {
      values.push(params.input.travelerType);
      sets.push(`traveler_type = $${values.length}::traveler_type`);
    }
    if (params.input.internalNotes !== undefined) {
      values.push(params.input.internalNotes?.trim() || null);
      sets.push(`internal_notes = $${values.length}`);
    }

    if (sets.length === 0) return;

    const updated = await client.query<{ id: string }>(
      `UPDATE customers
       SET ${sets.join(', ')}, updated_at = NOW()
       WHERE id = $1 AND agency_id = $2
       RETURNING id`,
      values
    );

    if (!updated.rows[0]) {
      throw new AppError('Customer profile not found.', 404, 'NOT_FOUND');
    }

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'CUSTOMER_UPDATED', 'customer', $3, $4::jsonb, $5)`,
      [
        params.agencyId,
        params.actorUserId,
        params.customerId,
        JSON.stringify({
          updatedFields: Object.keys(params.input),
          notesModified: params.input.internalNotes !== undefined,
        }),
        params.ipAddress,
      ]
    );
  });
}
