import type {
  AnalyticsOverviewDto,
  AnalyticsUtilizationDto,
  CreateExpenseInput,
  MonthlyPerformanceDto,
  OperationalExpenseDto,
  UpdateExpenseInput,
} from '@zeylanro/shared';
import * as financeRepo from './finance.repo';

function defaultPeriodRange(days = 30): { periodStart: string; periodEnd: string } {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - (days - 1));
  return {
    periodStart: start.toISOString().slice(0, 10),
    periodEnd: end.toISOString().slice(0, 10),
  };
}

export async function listExpenses(
  agencyId: string,
  filters: {
    category?: string;
    startDate?: string;
    endDate?: string;
    bookingId?: string;
    vehicleId?: string;
  }
): Promise<OperationalExpenseDto[]> {
  return financeRepo.findExpenses(agencyId, filters);
}

export async function createExpense(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  input: CreateExpenseInput;
}): Promise<OperationalExpenseDto> {
  return financeRepo.createExpense(params);
}

export async function updateExpense(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  expenseId: string;
  input: UpdateExpenseInput;
}): Promise<OperationalExpenseDto> {
  return financeRepo.updateExpense(params);
}

export async function deleteExpense(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  expenseId: string;
}): Promise<void> {
  return financeRepo.deleteExpense(params);
}

export async function getAnalyticsOverview(agencyId: string): Promise<AnalyticsOverviewDto> {
  return financeRepo.getAnalyticsOverview(agencyId, 30);
}

export async function getMonthlyPerformance(
  agencyId: string,
  months?: number
): Promise<MonthlyPerformanceDto> {
  return financeRepo.getMonthlyPerformance(agencyId, months ?? 6);
}

export async function getAnalyticsUtilization(
  agencyId: string,
  periodStart?: string,
  periodEnd?: string
): Promise<AnalyticsUtilizationDto> {
  const defaults = defaultPeriodRange(30);
  const start = periodStart || defaults.periodStart;
  const end = periodEnd && periodEnd >= start ? periodEnd : defaults.periodEnd;
  return financeRepo.getAnalyticsUtilization(agencyId, start, end);
}
