import type {
  AdminReviewDto,
  PublicReviewDto,
  ReviewStatus,
  SubmitPublicReviewInput,
} from '@zeylanro/shared';
import { query, withTransaction } from '../../config/db';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/error.middleware';

interface PublicReviewRow {
  id: string;
  reviewer_name: string;
  country: string | null;
  rating: number;
  comment: string;
  is_verified_traveler: boolean;
  created_at: Date | string;
}

interface AdminReviewRow extends PublicReviewRow {
  status: ReviewStatus;
  booking_reference_input: string | null;
  verified_booking_reference: string | null;
  verified_tour_title: string | null;
  moderated_at: Date | string | null;
}

function toIso(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : new Date(val).toISOString();
}

export async function resolveDefaultAgencyId(): Promise<string | null> {
  const res = await query<{ id: string }>(
    `SELECT id FROM agencies WHERE slug = $1 AND is_active = TRUE
     UNION ALL
     SELECT id FROM agencies WHERE is_active = TRUE ORDER BY 1 LIMIT 1`,
    [env.DEFAULT_AGENCY_SLUG]
  );
  return res.rows[0]?.id ?? null;
}

/**
 * Public retrieval: HARDCODED WHERE agency_id = $1 AND status = 'APPROVED'.
 * Never exposes email, phone, or internal booking IDs.
 */
export async function findPublicApprovedReviews(
  agencyId: string,
  limit = 12
): Promise<PublicReviewDto[]> {
  const res = await query<PublicReviewRow>(
    `SELECT
       r.id,
       r.reviewer_name,
       r.country,
       r.rating,
       r.comment,
       (r.booking_id IS NOT NULL) AS is_verified_traveler,
       r.created_at
     FROM customer_reviews r
     WHERE r.agency_id = $1
       AND r.status = 'APPROVED'::review_status
     ORDER BY r.created_at DESC
     LIMIT $2`,
    [agencyId, Math.min(Math.max(1, limit), 30)]
  );

  return res.rows.map((row) => ({
    id: row.id,
    reviewerName: row.reviewer_name,
    country: row.country,
    rating: Number(row.rating),
    comment: row.comment,
    isVerifiedTraveler: Boolean(row.is_verified_traveler),
    createdAt: toIso(row.created_at),
  }));
}

/**
 * Public review submission:
 * - Hardcodes status = 'PENDING' in SQL regardless of client payload.
 * - Optionally verifies bookingReference against bookings to attach booking_id.
 */
export async function insertPublicReview(params: {
  agencyId: string;
  input: SubmitPublicReviewInput;
}): Promise<{ id: string; isVerifiedTraveler: boolean }> {
  const { agencyId, input } = params;
  const cleanRef = input.bookingReference?.trim() || null;

  let matchedBookingId: string | null = null;
  if (cleanRef) {
    const bRes = await query<{ id: string }>(
      `SELECT id
       FROM bookings
       WHERE agency_id = $1 AND UPPER(booking_reference) = UPPER($2)
       LIMIT 1`,
      [agencyId, cleanRef]
    );
    matchedBookingId = bRes.rows[0]?.id ?? null;
  }

  const res = await query<{ id: string }>(
    `INSERT INTO customer_reviews (
       agency_id, booking_id, booking_reference_input, reviewer_name, country, rating, comment, status
     ) VALUES (
       $1, $2::uuid, $3, $4, $5, $6, $7, 'PENDING'::review_status
     )
     RETURNING id`,
    [
      agencyId,
      matchedBookingId,
      cleanRef,
      input.reviewerName,
      input.country?.trim() || null,
      input.rating,
      input.comment,
    ]
  );

  return {
    id: res.rows[0]!.id,
    isVerifiedTraveler: matchedBookingId !== null,
  };
}

/**
 * Admin moderation queue scoped strictly to agency_id.
 */
export async function findAdminReviews(
  agencyId: string,
  statusFilter?: string
): Promise<AdminReviewDto[]> {
  const params: unknown[] = [agencyId];
  let statusClause = '';

  if (statusFilter && ['PENDING', 'APPROVED', 'HIDDEN'].includes(statusFilter)) {
    params.push(statusFilter);
    statusClause = `AND r.status = $${params.length}::review_status`;
  }

  const res = await query<AdminReviewRow>(
    `SELECT
       r.id,
       r.reviewer_name,
       r.country,
       r.rating,
       r.comment,
       r.status,
       r.booking_reference_input,
       (r.booking_id IS NOT NULL) AS is_verified_traveler,
       b.booking_reference AS verified_booking_reference,
       b.tour_title AS verified_tour_title,
       r.moderated_at,
       r.created_at
     FROM customer_reviews r
     LEFT JOIN bookings b ON b.id = r.booking_id AND b.agency_id = r.agency_id
     WHERE r.agency_id = $1
     ${statusClause}
     ORDER BY
       CASE WHEN r.status = 'PENDING'::review_status THEN 0 ELSE 1 END,
       r.created_at DESC`,
    params
  );

  return res.rows.map((row) => ({
    id: row.id,
    reviewerName: row.reviewer_name,
    country: row.country,
    rating: Number(row.rating),
    comment: row.comment,
    isVerifiedTraveler: Boolean(row.is_verified_traveler),
    status: row.status,
    bookingReferenceInput: row.booking_reference_input,
    verifiedBookingReference: row.verified_booking_reference,
    verifiedTourTitle: row.verified_tour_title,
    moderatedAt: row.moderated_at ? toIso(row.moderated_at) : null,
    createdAt: toIso(row.created_at),
  }));
}

/**
 * Admin moderation status update with strict tenant filter WHERE id = $1 AND agency_id = $2.
 */
export async function updateReviewStatusByAdmin(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  reviewId: string;
  status: ReviewStatus;
}): Promise<AdminReviewDto> {
  await withTransaction(async (client) => {
    const res = await client.query<{ id: string }>(
      `UPDATE customer_reviews
       SET status = $3::review_status,
           moderated_by = $4,
           moderated_at = NOW(),
           updated_at = NOW()
       WHERE id = $1 AND agency_id = $2
       RETURNING id`,
      [params.reviewId, params.agencyId, params.status, params.actorUserId]
    );

    if (!res.rows[0]) {
      throw new AppError('Review not found.', 404, 'NOT_FOUND');
    }

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'REVIEW_MODERATED', 'customer_review', $3, $4::jsonb, $5)`,
      [
        params.agencyId,
        params.actorUserId,
        params.reviewId,
        JSON.stringify({ status: params.status }),
        params.ipAddress,
      ]
    );
  });

  const list = await findAdminReviews(params.agencyId);
  const updated = list.find((r) => r.id === params.reviewId);
  if (!updated) {
    throw new AppError('Review not found.', 404, 'NOT_FOUND');
  }
  return updated;
}

/**
 * Admin review deletion with strict tenant filter WHERE id = $1 AND agency_id = $2.
 */
export async function deleteReviewByAdmin(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  reviewId: string;
}): Promise<void> {
  await withTransaction(async (client) => {
    const res = await client.query<{ id: string; reviewer_name: string }>(
      `DELETE FROM customer_reviews
       WHERE id = $1 AND agency_id = $2
       RETURNING id, reviewer_name`,
      [params.reviewId, params.agencyId]
    );

    if (!res.rows[0]) {
      throw new AppError('Review not found.', 404, 'NOT_FOUND');
    }

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'REVIEW_DELETED', 'customer_review', $3, $4::jsonb, $5)`,
      [
        params.agencyId,
        params.actorUserId,
        params.reviewId,
        JSON.stringify({ reviewerName: res.rows[0].reviewer_name }),
        params.ipAddress,
      ]
    );
  });
}
