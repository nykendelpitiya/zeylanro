import type {
  CreatePublicInquiryInput,
  InquiryDto,
  InquiryReplyDto,
  InquiryType,
  PublicQuotationViewDto,
  QuotationItemDto,
  QuotationStatus,
  QuotationSummaryDto,
  RequestStatus,
} from '@zeylanro/shared';
import { env } from '../../config/env';
import { query, withTransaction } from '../../config/db';
import { AppError } from '../../middlewares/error.middleware';
import { upsertCustomerNonDestructive } from '../crm/crm.repo';
import { enqueueNotification } from '../notifications/notifications.repo';

interface InquiryRow {
  id: string;
  agency_id: string;
  reference_code: string;
  inquiry_type: InquiryType;
  full_name: string;
  email: string;
  phone: string | null;
  whatsapp: string | null;
  country: string | null;
  hotel_tier: string | null;
  trip_mode: 'package' | 'custom' | null;
  package_title: string | null;
  route_stops: unknown;
  start_date: Date | string | null;
  end_date: Date | string | null;
  trip_days: number | null;
  adults: number;
  children: number;
  large_bags: number;
  medium_bags: number;
  cabin_bags: number;
  matched_vehicle_id: string | null;
  matched_vehicle_label: string | null;
  message: string | null;
  status: RequestStatus;
  staff_notes: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface QuotationRow {
  id: string;
  agency_id: string;
  inquiry_id: string;
  quote_number: string;
  title: string;
  currency: string;
  subtotal: string | number;
  discount: string | number;
  total_amount: string | number;
  inclusions: unknown;
  exclusions: unknown;
  notes: string | null;
  valid_until: Date | string;
  status: QuotationStatus;
  tourist_feedback: string | null;
  viewed_at: Date | string | null;
  responded_at: Date | string | null;
  created_at: Date | string;
}

interface QuotationItemRow {
  id: string;
  sort_order: number;
  title: string;
  description: string | null;
  quantity: number;
  unit_price: string | number;
  line_total: string | number;
}

interface PublicQuotationJoinRow extends QuotationRow {
  reference_code: string;
  full_name: string;
  country: string | null;
  hotel_tier: string | null;
  package_title: string | null;
  route_stops: unknown;
  start_date: Date | string | null;
  end_date: Date | string | null;
  trip_days: number | null;
  adults: number;
  children: number;
  large_bags: number;
  medium_bags: number;
  cabin_bags: number;
  matched_vehicle_label: string | null;
  agency_name: string;
  agency_email: string | null;
  agency_whatsapp: string | null;
  v_registration_number: string | null;
  v_name: string | null;
  v_make: string | null;
  v_model: string | null;
  v_category: string | null;
  v_passenger_capacity: number | null;
  v_large_luggage_cap: number | null;
  v_medium_luggage_cap: number | null;
  v_cabin_luggage_cap: number | null;
  v_facilities: unknown;
  v_images: unknown;
  d_full_name: string | null;
  d_experience_years: number | null;
  d_photo_url: string | null;
  g_full_name: string | null;
  g_languages: unknown;
  g_qualifications: string | null;
  g_experience_years: number | null;
  g_photo_url: string | null;
}

function toStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((v): v is string => typeof v === 'string');
}

function toIso(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : String(val);
}

function toNullableIso(val: Date | string | null): string | null {
  return val ? toIso(val) : null;
}

function toNullableDateOnly(val: Date | string | null): string | null {
  if (!val) return null;
  if (val instanceof Date) {
    const y = val.getUTCFullYear();
    const m = String(val.getUTCMonth() + 1).padStart(2, '0');
    const d = String(val.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return String(val).slice(0, 10);
}

function mapQuotationSummary(row: QuotationRow): QuotationSummaryDto {
  return {
    id: row.id,
    inquiryId: row.inquiry_id,
    quoteNumber: row.quote_number,
    title: row.title,
    currency: row.currency,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    totalAmount: Number(row.total_amount),
    validUntil: toIso(row.valid_until),
    status: row.status,
    touristFeedback: row.tourist_feedback,
    viewedAt: toNullableIso(row.viewed_at),
    respondedAt: toNullableIso(row.responded_at),
    createdAt: toIso(row.created_at),
  };
}

function mapQuotationItem(row: QuotationItemRow): QuotationItemDto {
  return {
    id: row.id,
    sortOrder: row.sort_order,
    title: row.title,
    description: row.description,
    quantity: row.quantity,
    unitPrice: Number(row.unit_price),
    lineTotal: Number(row.line_total),
  };
}

function mapInquiryRow(row: InquiryRow, quotations: QuotationSummaryDto[]): InquiryDto {
  return {
    id: row.id,
    agencyId: row.agency_id,
    referenceCode: row.reference_code,
    inquiryType: row.inquiry_type,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    whatsapp: row.whatsapp,
    country: row.country,
    hotelTier: row.hotel_tier,
    tripMode: row.trip_mode,
    packageTitle: row.package_title,
    routeStops: toStringArray(row.route_stops),
    startDate: toNullableDateOnly(row.start_date),
    endDate: toNullableDateOnly(row.end_date),
    tripDays: row.trip_days,
    adults: row.adults,
    children: row.children,
    largeBags: row.large_bags,
    mediumBags: row.medium_bags,
    cabinBags: row.cabin_bags,
    matchedVehicleId: row.matched_vehicle_id,
    matchedVehicleLabel: row.matched_vehicle_label,
    message: row.message,
    status: row.status,
    staffNotes: row.staff_notes,
    quotations,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

const INQUIRY_COLUMNS = `
  id, agency_id, reference_code, inquiry_type, full_name, email, phone, whatsapp,
  country, hotel_tier, trip_mode, package_title, route_stops, start_date, end_date,
  trip_days, adults, children, large_bags, medium_bags, cabin_bags,
  matched_vehicle_id, matched_vehicle_label, message, status, staff_notes,
  created_at, updated_at
`;

export async function resolveDefaultAgencyId(): Promise<string | null> {
  const res = await query<{ id: string }>(
    `SELECT id FROM agencies WHERE slug = $1 AND is_active = TRUE
     UNION ALL
     SELECT id FROM agencies WHERE is_active = TRUE ORDER BY 1 LIMIT 1`,
    [env.DEFAULT_AGENCY_SLUG]
  );
  return res.rows[0]?.id ?? null;
}

export async function inquiryReferenceExists(
  agencyId: string,
  referenceCode: string
): Promise<boolean> {
  const res = await query<{ exists: boolean }>(
    `SELECT EXISTS(
       SELECT 1 FROM inquiries WHERE agency_id = $1 AND reference_code = $2
     ) AS exists`,
    [agencyId, referenceCode]
  );
  return Boolean(res.rows[0]?.exists);
}

export async function quotationNumberExists(
  agencyId: string,
  quoteNumber: string
): Promise<boolean> {
  const res = await query<{ exists: boolean }>(
    `SELECT EXISTS(
       SELECT 1 FROM quotations WHERE agency_id = $1 AND quote_number = $2
     ) AS exists`,
    [agencyId, quoteNumber]
  );
  return Boolean(res.rows[0]?.exists);
}

export async function insertPublicInquiry(params: {
  agencyId: string;
  referenceCode: string;
  input: CreatePublicInquiryInput;
  sourceIp: string | null;
}): Promise<{ id: string; referenceCode: string }> {
  const { agencyId, referenceCode, input, sourceIp } = params;
  const cleanEmail = input.email.trim().toLowerCase();

  return withTransaction(async (client) => {
    const customerId = await upsertCustomerNonDestructive(client, {
      agencyId,
      fullName: input.fullName,
      email: cleanEmail,
      whatsappNumber: input.whatsapp || input.phone || null,
      country: input.country || null,
    });

    const res = await client.query<{ id: string; reference_code: string }>(
      `INSERT INTO inquiries (
         agency_id, customer_id, reference_code, inquiry_type, full_name, email, phone, whatsapp,
         country, hotel_tier, trip_mode, package_title, route_stops,
         start_date, end_date, trip_days, adults, children,
         large_bags, medium_bags, cabin_bags, matched_vehicle_id, matched_vehicle_label,
         message, source_ip
       ) VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8,
         $9, $10, $11, $12, $13::jsonb,
         $14::date, $15::date, $16, $17, $18,
         $19, $20, $21, $22::uuid, $23,
         $24, $25
       )
       RETURNING id, reference_code`,
      [
        agencyId,
        customerId,
        referenceCode,
        input.inquiryType,
        input.fullName.trim(),
        cleanEmail,
        input.phone || null,
        input.whatsapp || null,
        input.country || null,
        input.hotelTier || null,
        input.tripMode ?? null,
        input.packageTitle || null,
        JSON.stringify(input.routeStops),
        input.startDate || null,
        input.endDate || null,
        input.tripDays ?? null,
        input.adults,
        input.children,
        input.largeBags,
        input.mediumBags,
        input.cabinBags,
        input.matchedVehicleId || null,
        input.matchedVehicleLabel || null,
        input.message || null,
        sourceIp,
      ]
    );

    return {
      id: res.rows[0]!.id,
      referenceCode: res.rows[0]!.reference_code,
    };
  });
}

export async function findAdminInquiries(
  agencyId: string,
  filters: { status?: string; type?: string }
): Promise<InquiryDto[]> {
  const params: unknown[] = [agencyId];
  const where: string[] = ['agency_id = $1'];

  if (filters.status && filters.status !== 'ALL') {
    params.push(filters.status);
    where.push(`status = $${params.length}::request_status`);
  }
  if (filters.type && filters.type !== 'ALL') {
    params.push(filters.type);
    where.push(`inquiry_type = $${params.length}`);
  }

  const [inqRes, quoteRes] = await Promise.all([
    query<InquiryRow>(
      `SELECT ${INQUIRY_COLUMNS}
       FROM inquiries
       WHERE ${where.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT 200`,
      params
    ),
    query<QuotationRow>(
      `SELECT id, agency_id, inquiry_id, quote_number, title, currency,
              subtotal, discount, total_amount, inclusions, exclusions, notes,
              valid_until, status, tourist_feedback, viewed_at, responded_at, created_at
       FROM quotations
       WHERE agency_id = $1
       ORDER BY created_at DESC`,
      [agencyId]
    ),
  ]);

  const quotesByInquiry = new Map<string, QuotationSummaryDto[]>();
  for (const row of quoteRes.rows) {
    const list = quotesByInquiry.get(row.inquiry_id) ?? [];
    list.push(mapQuotationSummary(row));
    quotesByInquiry.set(row.inquiry_id, list);
  }

  return inqRes.rows.map((row) => mapInquiryRow(row, quotesByInquiry.get(row.id) ?? []));
}

export async function findAdminInquiryById(
  agencyId: string,
  inquiryId: string
): Promise<InquiryDto | null> {
  const [inqRes, quoteRes] = await Promise.all([
    query<InquiryRow>(
      `SELECT ${INQUIRY_COLUMNS}
       FROM inquiries
       WHERE agency_id = $1 AND id = $2
       LIMIT 1`,
      [agencyId, inquiryId]
    ),
    query<QuotationRow>(
      `SELECT id, agency_id, inquiry_id, quote_number, title, currency,
              subtotal, discount, total_amount, inclusions, exclusions, notes,
              valid_until, status, tourist_feedback, viewed_at, responded_at, created_at
       FROM quotations
       WHERE agency_id = $1 AND inquiry_id = $2
       ORDER BY created_at DESC`,
      [agencyId, inquiryId]
    ),
  ]);

  const row = inqRes.rows[0];
  if (!row) return null;
  return mapInquiryRow(row, quoteRes.rows.map(mapQuotationSummary));
}

export async function updateAdminInquiryStatus(
  agencyId: string,
  inquiryId: string,
  status: RequestStatus,
  staffNotes?: string | null
): Promise<InquiryDto | null> {
  const res = await query<InquiryRow>(
    `UPDATE inquiries
     SET status = $3::request_status,
         staff_notes = COALESCE($4, staff_notes)
     WHERE agency_id = $1 AND id = $2
     RETURNING ${INQUIRY_COLUMNS}`,
    [agencyId, inquiryId, status, staffNotes ?? null]
  );

  const row = res.rows[0];
  if (!row) return null;
  return findAdminInquiryById(agencyId, row.id);
}

export async function findAvailableTeamResources(agencyId: string): Promise<{
  vehicles: {
    id: string;
    name: string;
    make: string;
    model: string;
    category: string;
    passengerCapacity: number;
    largeLuggageCap: number;
  }[];
  drivers: {
    id: string;
    fullName: string;
    experienceYears: number;
    status: string;
  }[];
  guides: {
    id: string;
    fullName: string;
    languages: string[];
    qualifications: string | null;
    experienceYears: number;
    status: string;
  }[];
}> {
  const [vRes, dRes, gRes] = await Promise.all([
    query<{
      id: string;
      name: string;
      make: string;
      model: string;
      category: string;
      passenger_capacity: number;
      large_luggage_cap: number;
    }>(
      `SELECT id, name, make, model, category, passenger_capacity, large_luggage_cap
       FROM vehicles
       WHERE agency_id = $1 AND status = 'AVAILABLE'
       ORDER BY passenger_capacity ASC, name ASC`,
      [agencyId]
    ),
    query<{
      id: string;
      full_name: string;
      experience_years: number;
      status: string;
    }>(
      `SELECT id, full_name, experience_years, status
       FROM drivers
       WHERE agency_id = $1 AND status = 'ACTIVE'
       ORDER BY full_name ASC`,
      [agencyId]
    ),
    query<{
      id: string;
      full_name: string;
      languages: unknown;
      qualifications: string | null;
      experience_years: number;
      status: string;
    }>(
      `SELECT id, full_name, languages, qualifications, experience_years, status
       FROM tour_guides
       WHERE agency_id = $1 AND status = 'ACTIVE'
       ORDER BY full_name ASC`,
      [agencyId]
    ),
  ]);

  return {
    vehicles: vRes.rows.map((r) => ({
      id: r.id,
      name: r.name,
      make: r.make,
      model: r.model,
      category: r.category,
      passengerCapacity: r.passenger_capacity,
      largeLuggageCap: r.large_luggage_cap,
    })),
    drivers: dRes.rows.map((r) => ({
      id: r.id,
      fullName: r.full_name,
      experienceYears: r.experience_years,
      status: r.status,
    })),
    guides: gRes.rows.map((r) => ({
      id: r.id,
      fullName: r.full_name,
      languages: toStringArray(r.languages),
      qualifications: r.qualifications,
      experienceYears: r.experience_years,
      status: r.status,
    })),
  };
}

export async function createQuotationTransaction(params: {
  agencyId: string;
  inquiryId: string;
  actorUserId: string;
  quoteNumber: string;
  tokenHash: string;
  title: string;
  currency: string;
  subtotal: number;
  discount: number;
  totalAmount: number;
  vehicleId: string | null;
  driverId: string | null;
  guideId: string | null;
  inclusions: string[];
  exclusions: string[];
  notes: string | null;
  validUntil: Date;
  items: { title: string; description: string | null; quantity: number; unitPrice: number; lineTotal: number }[];
}): Promise<{
  quotation: QuotationSummaryDto & {
    inclusions: string[];
    exclusions: string[];
    notes: string | null;
    items: QuotationItemDto[];
  };
}> {
  return withTransaction(async (client) => {
    const qRes = await client.query<QuotationRow>(
      `INSERT INTO quotations (
         agency_id, inquiry_id, quote_number, token_hash, title, currency,
         subtotal, discount, total_amount, vehicle_id, driver_id, guide_id,
         inclusions, exclusions, notes, valid_until, status, created_by
       ) VALUES (
         $1, $2, $3, $4, $5, $6,
         $7, $8, $9, $10::uuid, $11::uuid, $12::uuid,
         $13::jsonb, $14::jsonb, $15, $16::timestamptz, 'SENT'::quotation_status, $17
       )
       RETURNING id, agency_id, inquiry_id, quote_number, title, currency,
                 subtotal, discount, total_amount, inclusions, exclusions, notes,
                 valid_until, status, tourist_feedback, viewed_at, responded_at, created_at`,
      [
        params.agencyId,
        params.inquiryId,
        params.quoteNumber,
        params.tokenHash,
        params.title,
        params.currency,
        params.subtotal,
        params.discount,
        params.totalAmount,
        params.vehicleId,
        params.driverId,
        params.guideId,
        JSON.stringify(params.inclusions),
        JSON.stringify(params.exclusions),
        params.notes,
        params.validUntil.toISOString(),
        params.actorUserId,
      ]
    );

    const quoteRow = qRes.rows[0]!;
    const insertedItems: QuotationItemDto[] = [];

    for (let i = 0; i < params.items.length; i++) {
      const item = params.items[i]!;
      const itemRes = await client.query<QuotationItemRow>(
        `INSERT INTO quotation_items (
           quotation_id, sort_order, title, description, quantity, unit_price, line_total
         ) VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, sort_order, title, description, quantity, unit_price, line_total`,
        [
          quoteRow.id,
          i + 1,
          item.title,
          item.description,
          item.quantity,
          item.unitPrice,
          item.lineTotal,
        ]
      );
      insertedItems.push(mapQuotationItem(itemRes.rows[0]!));
    }

    // Automatically advance inquiry status to QUOTED
    await client.query(
      `UPDATE inquiries
       SET status = 'QUOTED'::request_status
       WHERE agency_id = $1 AND id = $2 AND status IN ('PENDING'::request_status, 'REVIEWING'::request_status)`,
      [params.agencyId, params.inquiryId]
    );

    // Audit log
    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata)
       VALUES ($1, $2, 'QUOTATION_CREATED', 'quotation', $3, $4::jsonb)`,
      [
        params.agencyId,
        params.actorUserId,
        quoteRow.id,
        JSON.stringify({ quoteNumber: params.quoteNumber, totalAmount: params.totalAmount }),
      ]
    );

    return {
      quotation: {
        ...mapQuotationSummary(quoteRow),
        inclusions: toStringArray(quoteRow.inclusions),
        exclusions: toStringArray(quoteRow.exclusions),
        notes: quoteRow.notes,
        items: insertedItems,
      },
    };
  });
}

export async function findPublicQuotationByTokenHash(
  tokenHash: string
): Promise<PublicQuotationViewDto | null> {
  const res = await query<PublicQuotationJoinRow>(
    `SELECT q.id, q.agency_id, q.inquiry_id, q.quote_number, q.title, q.currency,
            q.subtotal, q.discount, q.total_amount, q.inclusions, q.exclusions, q.notes,
            q.valid_until, q.status, q.tourist_feedback, q.viewed_at, q.responded_at, q.created_at,
            i.reference_code, i.full_name, i.country, i.hotel_tier, i.package_title,
            i.route_stops, i.start_date, i.end_date, i.trip_days, i.adults, i.children,
            i.large_bags, i.medium_bags, i.cabin_bags, i.matched_vehicle_label,
            a.name AS agency_name, a.contact_email AS agency_email, a.whatsapp_number AS agency_whatsapp,
            v.registration_number AS v_registration_number,
            v.name AS v_name, v.make AS v_make, v.model AS v_model, v.category AS v_category,
            v.passenger_capacity AS v_passenger_capacity, v.large_luggage_cap AS v_large_luggage_cap,
            v.medium_luggage_cap AS v_medium_luggage_cap, v.cabin_luggage_cap AS v_cabin_luggage_cap,
            v.facilities AS v_facilities, v.images AS v_images,
            d.full_name AS d_full_name, d.experience_years AS d_experience_years, d.photo_url AS d_photo_url,
            g.full_name AS g_full_name, g.languages AS g_languages,
            g.qualifications AS g_qualifications, g.experience_years AS g_experience_years, g.photo_url AS g_photo_url
     FROM quotations q
     INNER JOIN inquiries i ON i.id = q.inquiry_id
     INNER JOIN agencies a ON a.id = q.agency_id
     LEFT JOIN vehicles v ON v.id = q.vehicle_id AND v.agency_id = q.agency_id
     LEFT JOIN drivers d ON d.id = q.driver_id AND d.agency_id = q.agency_id
     LEFT JOIN tour_guides g ON g.id = q.guide_id AND g.agency_id = q.agency_id
     WHERE q.token_hash = $1
     LIMIT 1`,
    [tokenHash]
  );

  const row = res.rows[0];
  if (!row) return null;

  const itemsRes = await query<QuotationItemRow>(
    `SELECT id, sort_order, title, description, quantity, unit_price, line_total
     FROM quotation_items
     WHERE quotation_id = $1
     ORDER BY sort_order ASC`,
    [row.id]
  );

  // Mark as VIEWED on first open if currently SENT
  if (row.status === 'SENT') {
    await query(
      `UPDATE quotations
       SET status = 'VIEWED'::quotation_status, viewed_at = COALESCE(viewed_at, NOW())
       WHERE id = $1`,
      [row.id]
    );
    row.status = 'VIEWED';
  }

  const validUntilIso = toIso(row.valid_until);
  const isExpired = new Date(validUntilIso).getTime() < Date.now();

  return {
    quoteNumber: row.quote_number,
    referenceCode: row.reference_code,
    title: row.title,
    currency: row.currency,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    totalAmount: Number(row.total_amount),
    inclusions: toStringArray(row.inclusions),
    exclusions: toStringArray(row.exclusions),
    notes: row.notes,
    validUntil: validUntilIso,
    isExpired,
    status: isExpired && row.status !== 'ACCEPTED' ? 'EXPIRED' : row.status,
    touristFeedback: row.tourist_feedback,
    respondedAt: toNullableIso(row.responded_at),
    traveler: {
      fullName: row.full_name,
      country: row.country,
      hotelTier: row.hotel_tier,
      packageTitle: row.package_title,
      routeStops: toStringArray(row.route_stops),
      startDate: toNullableDateOnly(row.start_date),
      endDate: toNullableDateOnly(row.end_date),
      tripDays: row.trip_days,
      adults: row.adults,
      children: row.children,
      largeBags: row.large_bags,
      mediumBags: row.medium_bags,
      cabinBags: row.cabin_bags,
      matchedVehicleLabel: row.matched_vehicle_label,
    },
    agency: {
      name: row.agency_name,
      contactEmail: row.agency_email,
      whatsappNumber: row.agency_whatsapp,
    },
    assignedVehicle: row.v_name
      ? {
          registrationNumber: row.v_registration_number ?? '',
          name: row.v_name,
          make: row.v_make ?? '',
          model: row.v_model ?? '',
          category: row.v_category ?? '',
          passengerCapacity: row.v_passenger_capacity ?? 0,
          largeLuggageCap: row.v_large_luggage_cap ?? 0,
          mediumLuggageCap: row.v_medium_luggage_cap ?? 0,
          cabinLuggageCap: row.v_cabin_luggage_cap ?? 0,
          facilities: toStringArray(row.v_facilities),
          imageUrl: toStringArray(row.v_images)[0] ?? null,
        }
      : null,
    assignedDriver: row.d_full_name
      ? {
          fullName: row.d_full_name,
          experienceYears: row.d_experience_years ?? 0,
          photoUrl: row.d_photo_url ?? null,
        }
      : null,
    assignedGuide: row.g_full_name
      ? {
          fullName: row.g_full_name,
          languages: toStringArray(row.g_languages),
          qualifications: row.g_qualifications,
          experienceYears: row.g_experience_years ?? 0,
          photoUrl: row.g_photo_url ?? null,
        }
      : null,
    items: itemsRes.rows.map(mapQuotationItem),
    createdAt: toIso(row.created_at),
  };
}

export async function recordTouristQuotationResponse(params: {
  tokenHash: string;
  decision: 'ACCEPTED' | 'CHANGES_REQUESTED';
  feedback: string | null;
}): Promise<{
  quoteNumber: string;
  referenceCode: string;
  touristName: string;
  status: QuotationStatus;
} | null> {
  const res = await query<{
    id: string;
    inquiry_id: string;
    quote_number: string;
    valid_until: Date | string;
    reference_code: string;
    full_name: string;
  }>(
    `SELECT q.id, q.inquiry_id, q.quote_number, q.valid_until, i.reference_code, i.full_name
     FROM quotations q
     INNER JOIN inquiries i ON i.id = q.inquiry_id
     WHERE q.token_hash = $1
     LIMIT 1`,
    [params.tokenHash]
  );

  const row = res.rows[0];
  if (!row) return null;

  await query(
    `UPDATE quotations
     SET status = $2::quotation_status,
         tourist_feedback = $3,
         responded_at = NOW()
     WHERE id = $1`,
    [row.id, params.decision, params.feedback]
  );

  return {
    quoteNumber: row.quote_number,
    referenceCode: row.reference_code,
    touristName: row.full_name,
    status: params.decision,
  };
}

// ============================================================================
// Direct Admin Email Replies (Atomic 3-Table Transaction + Live Delivery Sync)
// ============================================================================

interface InquiryReplyJoinRow {
  id: string;
  inquiry_id: string;
  subject: string;
  body: string;
  replied_by: string;
  replied_by_name: string;
  replied_by_email: string;
  email_notification_id: string | null;
  delivery_status: 'QUEUED' | 'SENT' | 'FAILED' | 'CANCELLED' | null;
  delivery_error: string | null;
  sent_at: Date | string | null;
  created_at: Date | string;
}

function mapReplyRow(row: InquiryReplyJoinRow): InquiryReplyDto {
  return {
    id: row.id,
    inquiryId: row.inquiry_id,
    subject: row.subject,
    body: row.body,
    repliedById: row.replied_by,
    repliedByName: row.replied_by_name,
    repliedByEmail: row.replied_by_email,
    emailNotificationId: row.email_notification_id,
    deliveryStatus: row.delivery_status,
    deliveryError: row.delivery_error,
    sentAt: row.sent_at ? toIso(row.sent_at) : null,
    createdAt: toIso(row.created_at),
  };
}

export async function findInquiryReplies(
  agencyId: string,
  inquiryId: string
): Promise<InquiryReplyDto[]> {
  const res = await query<InquiryReplyJoinRow>(
    `SELECT
       r.id,
       r.inquiry_id,
       r.subject,
       r.body,
       r.replied_by,
       u.full_name AS replied_by_name,
       u.email AS replied_by_email,
       r.email_notification_id,
       en.status::text AS delivery_status,
       en.error_message AS delivery_error,
       en.sent_at,
       r.created_at
     FROM inquiry_replies r
     JOIN users u ON u.id = r.replied_by
     LEFT JOIN email_notifications en ON en.id = r.email_notification_id
     WHERE r.agency_id = $1 AND r.inquiry_id = $2
     ORDER BY r.created_at ASC`,
    [agencyId, inquiryId]
  );

  return res.rows.map(mapReplyRow);
}

/**
 * Atomic 3-Table Transaction for Direct Admin Email Replies:
 * 1. Double-click duplicate guard (identical body within last 10 seconds -> 409)
 * 2. Queue outgoing email in email_notifications (with replyTo = agencies.contact_email)
 * 3. Insert reply record in inquiry_replies linked to email_notification_id & replied_by
 * 4. Conditional status update: PENDING -> REVIEWING (never downgrades QUOTED/CONVERTED) or CLOSED if markAsClosed
 * 5. Record INQUIRY_REPLIED in immutable audit_logs
 */
export async function createInquiryReplyTransaction(params: {
  agencyId: string;
  inquiryId: string;
  actorUserId: string;
  actorName: string;
  ipAddress: string | null;
  subject: string;
  body: string;
  markAsClosed: boolean;
}): Promise<{ reply: InquiryReplyDto; updatedStatus: RequestStatus }> {
  const result = await withTransaction(async (client) => {
    // 1. Lock target inquiry scoped strictly to agency_id + fetch agency contact_email
    const inqRes = await client.query<{
      id: string;
      reference_code: string;
      full_name: string;
      email: string;
      status: RequestStatus;
      agency_contact_email: string;
    }>(
      `SELECT
         i.id, i.reference_code, i.full_name, i.email, i.status,
         COALESCE(NULLIF(TRIM(a.contact_email), ''), $3) AS agency_contact_email
       FROM inquiries i
       JOIN agencies a ON a.id = i.agency_id
       WHERE i.id = $1 AND i.agency_id = $2
       FOR UPDATE OF i`,
      [params.inquiryId, params.agencyId, env.AGENCY_NOTIFICATION_EMAIL]
    );

    const inquiry = inqRes.rows[0];
    if (!inquiry) {
      throw new AppError('Inquiry not found for your agency.', 404, 'INQUIRY_NOT_FOUND');
    }

    // 2. Backend Double-Click Idempotency Guard (identical reply within last 10 seconds)
    const dupRes = await client.query<{ exists: boolean }>(
      `SELECT EXISTS(
         SELECT 1
         FROM inquiry_replies
         WHERE agency_id = $1
           AND inquiry_id = $2
           AND body = $3
           AND created_at >= NOW() - INTERVAL '10 seconds'
       ) AS exists`,
      [params.agencyId, params.inquiryId, params.body]
    );
    if (dupRes.rows[0]?.exists) {
      throw new AppError(
        'An identical reply was just sent a few seconds ago. Please wait before sending again.',
        409,
        'DUPLICATE_REPLY'
      );
    }

    // 3. Queue outgoing branded email in email_notifications with replyTo = agencies.contact_email
    const emailNotificationId = await enqueueNotification(
      {
        agencyId: params.agencyId,
        recipientEmail: inquiry.email,
        replyToEmail: inquiry.agency_contact_email,
        templateKey: 'INQUIRY_DIRECT_REPLY',
        subject: params.subject,
        payload: {
          customerName: inquiry.full_name,
          referenceCode: inquiry.reference_code,
          staffName: params.actorName,
          replyBody: params.body,
        },
      },
      client
    );

    // 4. Insert reply record linked to inquiry, staff user, and email_notification
    const replyRes = await client.query<{ id: string }>(
      `INSERT INTO inquiry_replies (
         agency_id, inquiry_id, replied_by, email_notification_id, subject, body
       ) VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        params.agencyId,
        params.inquiryId,
        params.actorUserId,
        emailNotificationId,
        params.subject,
        params.body,
      ]
    );
    const replyId = replyRes.rows[0]!.id;

    // 5. Status Protection Rule:
    //    - If markAsClosed -> CLOSED
    //    - Otherwise ONLY transition PENDING -> REVIEWING (never downgrade QUOTED or CONVERTED)
    let nextStatus: RequestStatus = inquiry.status;
    if (params.markAsClosed) {
      await client.query(
        `UPDATE inquiries
         SET status = 'CLOSED'::request_status, updated_at = NOW()
         WHERE id = $1 AND agency_id = $2`,
        [params.inquiryId, params.agencyId]
      );
      nextStatus = 'CLOSED';
    } else if (inquiry.status === 'PENDING') {
      await client.query(
        `UPDATE inquiries
         SET status = 'REVIEWING'::request_status, updated_at = NOW()
         WHERE id = $1 AND agency_id = $2 AND status = 'PENDING'::request_status`,
        [params.inquiryId, params.agencyId]
      );
      nextStatus = 'REVIEWING';
    }

    // 6. Record immutable audit log entry
    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'INQUIRY_REPLIED', 'inquiry', $3, $4::jsonb, $5)`,
      [
        params.agencyId,
        params.actorUserId,
        params.inquiryId,
        JSON.stringify({
          replyId,
          emailNotificationId,
          referenceCode: inquiry.reference_code,
          recipientEmail: inquiry.email,
          previousStatus: inquiry.status,
          newStatus: nextStatus,
        }),
        params.ipAddress,
      ]
    );

    return { replyId, nextStatus };
  });

  const replies = await findInquiryReplies(params.agencyId, params.inquiryId);
  const created = replies.find((r) => r.id === result.replyId);
  if (!created) {
    throw new AppError('Failed to load created reply.', 500, 'INTERNAL_ERROR');
  }
  return { reply: created, updatedStatus: result.nextStatus };
}
