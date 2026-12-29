import type {
  AdminReviewDto,
  PublicReviewDto,
  ReviewStatus,
  SubmitPublicReviewInput,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as reviewsRepo from './reviews.repo';

export async function listPublicReviews(limit?: number): Promise<PublicReviewDto[]> {
  const agencyId = await reviewsRepo.resolveDefaultAgencyId();
  if (!agencyId) return [];
  return reviewsRepo.findPublicApprovedReviews(agencyId, limit ?? 12);
}

export async function submitPublicReview(
  input: SubmitPublicReviewInput
): Promise<{ submitted: boolean; message: string }> {
  // Silent honeypot discard for automated bots
  if (input.zey_hp_review && input.zey_hp_review.trim().length > 0) {
    return {
      submitted: true,
      message: 'Thank you for sharing your story! Your review is pending moderation.',
    };
  }

  const agencyId = await reviewsRepo.resolveDefaultAgencyId();
  if (!agencyId) {
    throw new AppError('Agency configuration not found.', 500, 'AGENCY_NOT_FOUND');
  }

  await reviewsRepo.insertPublicReview({ agencyId, input });

  return {
    submitted: true,
    message: 'Thank you for sharing your story! Your review will appear once approved by our team.',
  };
}

export async function listAdminReviews(
  agencyId: string,
  statusFilter?: string
): Promise<AdminReviewDto[]> {
  return reviewsRepo.findAdminReviews(agencyId, statusFilter);
}

export async function moderateReviewStatus(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  reviewId: string;
  status: ReviewStatus;
}): Promise<AdminReviewDto> {
  return reviewsRepo.updateReviewStatusByAdmin(params);
}

export async function deleteReview(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  reviewId: string;
}): Promise<void> {
  return reviewsRepo.deleteReviewByAdmin(params);
}
