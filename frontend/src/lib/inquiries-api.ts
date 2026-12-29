import type {
  ApiSuccessResponse,
  CreatedQuotationWithLinkDto,
  CreatePublicInquiryInput,
  CreateQuotationInput,
  InquiryDto,
  PublicInquiryReceiptDto,
  PublicQuotationViewDto,
  RespondToQuotationInput,
  UpdateInquiryStatusInput,
} from '@zeylanro/shared';
import { apiFetch } from '@/services/api-client';

export async function submitPublicInquiry(
  input: CreatePublicInquiryInput
): Promise<PublicInquiryReceiptDto> {
  const res = await apiFetch<ApiSuccessResponse<PublicInquiryReceiptDto>>(
    '/public/inquiries',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

export async function fetchPublicQuotationByToken(
  token: string
): Promise<PublicQuotationViewDto> {
  const res = await apiFetch<ApiSuccessResponse<PublicQuotationViewDto>>(
    `/public/quotations/${encodeURIComponent(token)}`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function respondToPublicQuotation(
  token: string,
  input: RespondToQuotationInput
): Promise<{ status: string; message: string }> {
  const res = await apiFetch<ApiSuccessResponse<{ status: string; message: string }>>(
    `/public/quotations/${encodeURIComponent(token)}/respond`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

export async function fetchAdminInquiries(params: {
  status?: string;
  type?: string;
} = {}): Promise<InquiryDto[]> {
  const sp = new URLSearchParams();
  if (params.status && params.status !== 'ALL') sp.set('status', params.status);
  if (params.type && params.type !== 'ALL') sp.set('type', params.type);
  const qs = sp.toString();

  const res = await apiFetch<ApiSuccessResponse<InquiryDto[]>>(
    `/admin/inquiries${qs ? `?${qs}` : ''}`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function updateAdminInquiryStatus(
  inquiryId: string,
  input: UpdateInquiryStatusInput
): Promise<InquiryDto> {
  const res = await apiFetch<ApiSuccessResponse<InquiryDto>>(
    `/admin/inquiries/${encodeURIComponent(inquiryId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

export interface AdminTeamResourcesDto {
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
}

export async function fetchAdminTeamResources(): Promise<AdminTeamResourcesDto> {
  const res = await apiFetch<ApiSuccessResponse<AdminTeamResourcesDto>>(
    '/admin/inquiries/resources',
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function createAdminQuotation(
  inquiryId: string,
  input: CreateQuotationInput
): Promise<CreatedQuotationWithLinkDto> {
  const res = await apiFetch<ApiSuccessResponse<CreatedQuotationWithLinkDto>>(
    `/admin/inquiries/${encodeURIComponent(inquiryId)}/quotations`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}
