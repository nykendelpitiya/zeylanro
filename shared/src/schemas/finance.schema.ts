import { z } from 'zod';

export const EXPENSE_CATEGORIES = [
  'FUEL',
  'MAINTENANCE',
  'REPAIR',
  'DRIVER',
  'GUIDE',
  'PARKING_TOLL',
  'ACCOMMODATION',
  'OTHER',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const SUPPORTED_CURRENCIES = ['LKR', 'USD', 'EUR', 'GBP'] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

// ============================================================================
// Operational Expense Schemas & DTOs
// ============================================================================

export const createExpenseSchema = z.object({
  category: z.enum(EXPENSE_CATEGORIES),
  amount: z.coerce.number().positive('Expense amount must be greater than 0').max(100000000),
  currency: z.enum(SUPPORTED_CURRENCIES).default('LKR'),
  expenseDate: z.string().regex(isoDateRegex, 'Expense date must be YYYY-MM-DD'),
  description: z.string().trim().min(2, 'Description is required').max(1000),
  receiptReference: z.string().trim().max(120).optional().nullable().or(z.literal('')),
  bookingId: z.string().uuid().optional().nullable().or(z.literal('')),
  vehicleId: z.string().uuid().optional().nullable().or(z.literal('')),
  driverId: z.string().uuid().optional().nullable().or(z.literal('')),
  guideId: z.string().uuid().optional().nullable().or(z.literal('')),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

export const updateExpenseSchema = z.object({
  category: z.enum(EXPENSE_CATEGORIES).optional(),
  amount: z.coerce.number().positive('Expense amount must be greater than 0').max(100000000).optional(),
  currency: z.enum(SUPPORTED_CURRENCIES).optional(),
  expenseDate: z.string().regex(isoDateRegex, 'Expense date must be YYYY-MM-DD').optional(),
  description: z.string().trim().min(2).max(1000).optional(),
  receiptReference: z.string().trim().max(120).optional().nullable().or(z.literal('')),
  bookingId: z.string().uuid().optional().nullable().or(z.literal('')),
  vehicleId: z.string().uuid().optional().nullable().or(z.literal('')),
  driverId: z.string().uuid().optional().nullable().or(z.literal('')),
  guideId: z.string().uuid().optional().nullable().or(z.literal('')),
});

export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;

export interface OperationalExpenseDto {
  id: string;
  agencyId: string;
  category: ExpenseCategory;
  amount: number;
  currency: string;
  normalizedAmountUsd: number;
  expenseDate: string;
  description: string;
  receiptReference: string | null;
  booking: { id: string; bookingReference: string; tourTitle: string } | null;
  vehicle: { id: string; name: string; registrationNumber: string } | null;
  driver: { id: string; fullName: string } | null;
  guide: { id: string; fullName: string } | null;
  recordedByName: string | null;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Financial & Operational Analytics DTOs
// ============================================================================

export interface CurrencyTotalDto {
  currency: string;
  amount: number;
}

export interface AnalyticsOverviewDto {
  baseCurrency: string;
  exchangeRates: {
    lkrPerUsd: number;
    eurPerUsd: number;
    gbpPerUsd: number;
    source: 'LIVE_API' | 'ENV_FALLBACK';
    updatedAt: string;
  };
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMarginPct: number;
  revenueByCurrency: CurrencyTotalDto[];
  expensesByCurrency: CurrencyTotalDto[];
  activeAndUpcomingTrips: number;
  completedTrips: number;
  pendingInquiries: number;
  fleetUtilizationPct: number;
  utilizationWindowDays: number;
  bookingStatusBreakdown: { status: string; count: number }[];
}

export interface MonthlyPerformancePointDto {
  monthKey: string; // YYYY-MM
  monthLabel: string; // e.g., "Dec 2026"
  revenue: number;
  expenses: number;
  netProfit: number;
  bookingsCount: number;
}

export interface MonthlyPerformanceDto {
  baseCurrency: string;
  months: number;
  series: MonthlyPerformancePointDto[];
}

export interface VehicleUtilizationItemDto {
  vehicleId: string;
  name: string;
  registrationNumber: string;
  category: string;
  status: string;
  bookedDays: number;
  periodDays: number;
  utilizationPct: number;
  maintenanceBlocksCount: number;
  maintenanceExpenseUsd: number;
}

export interface ExpenseCategoryBreakdownDto {
  category: ExpenseCategory;
  totalAmountUsd: number;
  entriesCount: number;
  sharePct: number;
}

export interface BookingProfitItemDto {
  bookingId: string;
  bookingReference: string;
  tourTitle: string;
  status: string;
  startDate: string;
  revenueUsd: number;
  expensesUsd: number;
  netProfitUsd: number;
}

export interface AnalyticsUtilizationDto {
  baseCurrency: string;
  periodStart: string;
  periodEnd: string;
  periodDays: number;
  overallUtilizationPct: number;
  totalAvailableVehicles: number;
  totalBookedVehicleDays: number;
  vehicles: VehicleUtilizationItemDto[];
  expenseByCategory: ExpenseCategoryBreakdownDto[];
  topBookingsProfit: BookingProfitItemDto[];
}
