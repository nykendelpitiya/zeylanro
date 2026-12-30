import type {
  ApiSuccessResponse,
  CreatedQuotationWithLinkDto,
  CreateInquiryReplyInput,
  CreatePublicInquiryInput,
  CreateQuotationInput,
  InquiryDto,
  InquiryReplyDto,
  PublicContactReceiptDto,
  PublicInquiryReceiptDto,
  PublicQuotationViewDto,
  RequestStatus,
  RespondToQuotationInput,
  SubmitPublicContactInput,
  UpdateInquiryStatusInput,
} from '@zeylanro/shared';
import { apiFetch } from '@/services/api-client';

export async function submitPublicContact(
  input: SubmitPublicContactInput
): Promise<PublicContactReceiptDto> {
  const res = await apiFetch<ApiSuccessResponse<PublicContactReceiptDto>>('/public/contact', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.data;
}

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

export async function fetchInquiryReplies(inquiryId: string): Promise<InquiryReplyDto[]> {
  const res = await apiFetch<ApiSuccessResponse<InquiryReplyDto[]>>(
    `/admin/inquiries/${encodeURIComponent(inquiryId)}/replies`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function sendAdminInquiryReply(
  inquiryId: string,
  input: CreateInquiryReplyInput
): Promise<{ reply: InquiryReplyDto; updatedStatus: RequestStatus }> {
  const res = await apiFetch<
    ApiSuccessResponse<{ reply: InquiryReplyDto; updatedStatus: RequestStatus }>
  >(`/admin/inquiries/${encodeURIComponent(inquiryId)}/replies`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.data;
}
