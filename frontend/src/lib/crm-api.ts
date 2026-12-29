import type {
  AdminReviewDto,
  ApiSuccessResponse,
  CreateCustomerInput,
  CustomerDirectoryResponseDto,
  CustomerProfile360Dto,
  PublicReviewDto,
  ReviewStatus,
  SubmitPublicReviewInput,
  UpdateCustomerInput,
} from '@zeylanro/shared';
import { apiFetch } from '@/services/api-client';

// ============================================================================
// Admin Customer CRM API
// ============================================================================

export async function fetchAdminCustomers(params?: {
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<CustomerDirectoryResponseDto> {
  const sp = new URLSearchParams();
  if (params?.search?.trim()) sp.set('search', params.search.trim());
  if (params?.limit) sp.set('limit', String(params.limit));
  if (params?.offset) sp.set('offset', String(params.offset));
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  const res = await apiFetch<ApiSuccessResponse<CustomerDirectoryResponseDto>>(
    `/admin/customers${qs}`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function fetchCustomer360(customerId: string): Promise<CustomerProfile360Dto> {
  const res = await apiFetch<ApiSuccessResponse<CustomerProfile360Dto>>(
    `/admin/customers/${encodeURIComponent(customerId)}`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function createAdminCustomer(
  input: CreateCustomerInput
): Promise<CustomerProfile360Dto> {
  const res = await apiFetch<ApiSuccessResponse<CustomerProfile360Dto>>('/admin/customers', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateAdminCustomer(
  customerId: string,
  input: UpdateCustomerInput
): Promise<CustomerProfile360Dto> {
  const res = await apiFetch<ApiSuccessResponse<CustomerProfile360Dto>>(
    `/admin/customers/${encodeURIComponent(customerId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

// ============================================================================
// Public Testimonials & Admin Review Moderation API
// ============================================================================

export async function fetchPublicReviews(limit = 12): Promise<PublicReviewDto[]> {
  const res = await apiFetch<ApiSuccessResponse<PublicReviewDto[]>>(
    `/public/reviews?limit=${encodeURIComponent(String(limit))}`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function submitPublicReview(
  input: SubmitPublicReviewInput
): Promise<{ submitted: boolean; message: string }> {
  const res = await apiFetch<ApiSuccessResponse<{ submitted: boolean; message: string }>>(
    '/public/reviews',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

export async function fetchAdminReviews(status?: string): Promise<AdminReviewDto[]> {
  const qs = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
  const res = await apiFetch<ApiSuccessResponse<AdminReviewDto[]>>(`/admin/reviews${qs}`, {
    method: 'GET',
    cache: 'no-store',
  });
  return res.data;
}

export async function moderateAdminReviewStatus(
  reviewId: string,
  status: ReviewStatus
): Promise<AdminReviewDto> {
  const res = await apiFetch<ApiSuccessResponse<AdminReviewDto>>(
    `/admin/reviews/${encodeURIComponent(reviewId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
  return res.data;
}

export async function deleteAdminReview(reviewId: string): Promise<void> {
  await apiFetch<ApiSuccessResponse<{ deleted: boolean }>>(
    `/admin/reviews/${encodeURIComponent(reviewId)}`,
    { method: 'DELETE' }
  );
}
