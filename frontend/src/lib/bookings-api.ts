import type {
  ApiSuccessResponse,
  AssignBookingResourcesInput,
  BookingDto,
  ConvertQuotationToBookingInput,
  ResourceAvailabilityDto,
  UpdateBookingStatusInput,
} from '@zeylanro/shared';
import { apiFetch } from '@/services/api-client';

export async function fetchAdminBookings(status?: string): Promise<BookingDto[]> {
  const qs = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
  const res = await apiFetch<ApiSuccessResponse<BookingDto[]>>(`/admin/bookings${qs}`, {
    method: 'GET',
    cache: 'no-store',
  });
  return res.data;
}

export async function fetchResourceAvailability(
  startDate: string,
  endDate: string,
  excludeBookingId?: string
): Promise<ResourceAvailabilityDto> {
  const sp = new URLSearchParams({ startDate, endDate });
  if (excludeBookingId) sp.set('excludeBookingId', excludeBookingId);
  const res = await apiFetch<ApiSuccessResponse<ResourceAvailabilityDto>>(
    `/admin/bookings/availability?${sp.toString()}`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function convertQuotationToBooking(
  quotationId: string,
  input: ConvertQuotationToBookingInput
): Promise<BookingDto> {
  const res = await apiFetch<ApiSuccessResponse<BookingDto>>(
    `/admin/bookings/from-quotation/${encodeURIComponent(quotationId)}`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

export async function updateAdminBookingStatus(
  bookingId: string,
  input: UpdateBookingStatusInput
): Promise<BookingDto> {
  const res = await apiFetch<ApiSuccessResponse<BookingDto>>(
    `/admin/bookings/${encodeURIComponent(bookingId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

export async function assignAdminBookingResources(
  bookingId: string,
  input: AssignBookingResourcesInput
): Promise<BookingDto> {
  const res = await apiFetch<ApiSuccessResponse<BookingDto>>(
    `/admin/bookings/${encodeURIComponent(bookingId)}/resources`,
    {
      method: 'PUT',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}
