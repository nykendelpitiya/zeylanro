import type {
  AnalyticsOverviewDto,
  AnalyticsUtilizationDto,
  ApiSuccessResponse,
  CreateExpenseInput,
  MonthlyPerformanceDto,
  OperationalExpenseDto,
  UpdateExpenseInput,
} from '@zeylanro/shared';
import { apiFetch } from '@/services/api-client';

export async function fetchAdminExpenses(filters?: {
  category?: string;
  startDate?: string;
  endDate?: string;
  bookingId?: string;
  vehicleId?: string;
}): Promise<OperationalExpenseDto[]> {
  const sp = new URLSearchParams();
  if (filters?.category && filters.category !== 'ALL') sp.set('category', filters.category);
  if (filters?.startDate) sp.set('startDate', filters.startDate);
  if (filters?.endDate) sp.set('endDate', filters.endDate);
  if (filters?.bookingId) sp.set('bookingId', filters.bookingId);
  if (filters?.vehicleId) sp.set('vehicleId', filters.vehicleId);
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  const res = await apiFetch<ApiSuccessResponse<OperationalExpenseDto[]>>(
    `/admin/expenses${qs}`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function createAdminExpense(
  input: CreateExpenseInput
): Promise<OperationalExpenseDto> {
  const res = await apiFetch<ApiSuccessResponse<OperationalExpenseDto>>('/admin/expenses', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function updateAdminExpense(
  expenseId: string,
  input: UpdateExpenseInput
): Promise<OperationalExpenseDto> {
  const res = await apiFetch<ApiSuccessResponse<OperationalExpenseDto>>(
    `/admin/expenses/${encodeURIComponent(expenseId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

export async function deleteAdminExpense(expenseId: string): Promise<void> {
  await apiFetch<ApiSuccessResponse<{ deleted: boolean }>>(
    `/admin/expenses/${encodeURIComponent(expenseId)}`,
    { method: 'DELETE' }
  );
}

export async function fetchAnalyticsOverview(): Promise<AnalyticsOverviewDto> {
  const res = await apiFetch<ApiSuccessResponse<AnalyticsOverviewDto>>(
    '/admin/analytics/overview',
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function fetchMonthlyPerformance(months: 6 | 12 = 6): Promise<MonthlyPerformanceDto> {
  const res = await apiFetch<ApiSuccessResponse<MonthlyPerformanceDto>>(
    `/admin/analytics/monthly-performance?months=${months}`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}

export async function fetchAnalyticsUtilization(params?: {
  startDate?: string;
  endDate?: string;
}): Promise<AnalyticsUtilizationDto> {
  const sp = new URLSearchParams();
  if (params?.startDate) sp.set('startDate', params.startDate);
  if (params?.endDate) sp.set('endDate', params.endDate);
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  const res = await apiFetch<ApiSuccessResponse<AnalyticsUtilizationDto>>(
    `/admin/analytics/utilization${qs}`,
    { method: 'GET', cache: 'no-store' }
  );
  return res.data;
}
