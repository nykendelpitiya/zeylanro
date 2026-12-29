import type {
  AnalyticsOverviewDto,
  AnalyticsUtilizationDto,
  BookingProfitItemDto,
  CreateExpenseInput,
  CurrencyTotalDto,
  ExpenseCategory,
  ExpenseCategoryBreakdownDto,
  MonthlyPerformanceDto,
  MonthlyPerformancePointDto,
  OperationalExpenseDto,
  UpdateExpenseInput,
  VehicleUtilizationItemDto,
} from '@zeylanro/shared';
import { query, withTransaction } from '../../config/db';
import { env } from '../../config/env';
import { AppError } from '../../middlewares/error.middleware';
import { getLiveExchangeRates, type ExchangeRatesSnapshot } from './exchange-rates.service';

interface ExpenseJoinRow {
  id: string;
  agency_id: string;
  category: ExpenseCategory;
  amount: string | number;
  currency: string;
  expense_date: Date | string;
  description: string;
  receipt_reference: string | null;
  booking_id: string | null;
  b_ref: string | null;
  b_title: string | null;
  vehicle_id: string | null;
  v_name: string | null;
  v_reg: string | null;
  driver_id: string | null;
  d_name: string | null;
  guide_id: string | null;
  g_name: string | null;
  recorded_by_name: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

function toIso(val: Date | string): string {
  return val instanceof Date ? val.toISOString() : new Date(val).toISOString();
}

function toDateOnly(val: Date | string): string {
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function normalizeToUsd(
  amount: number,
  currency: string,
  rates: ExchangeRatesSnapshot
): number {
  const code = (currency || 'USD').toUpperCase();
  if (code === 'USD') return round2(amount);
  if (code === 'LKR') return round2(amount / rates.lkrPerUsd);
  if (code === 'EUR') return round2(amount / rates.eurPerUsd);
  if (code === 'GBP') return round2(amount / rates.gbpPerUsd);
  return round2(amount);
}

/**
 * Reusable parameterized SQL CASE expression to normalize any currency column to USD.
 * Uses $lkrIdx, $eurIdx, $gbpIdx positional parameters sourced from env.ts.
 */
function sqlNormalizeUsd(
  amountCol: string,
  currencyCol: string,
  lkrIdx: number,
  eurIdx: number,
  gbpIdx: number
): string {
  return `CASE UPPER(${currencyCol})
    WHEN 'USD' THEN ${amountCol}::numeric
    WHEN 'LKR' THEN ${amountCol}::numeric / $${lkrIdx}::numeric
    WHEN 'EUR' THEN ${amountCol}::numeric / $${eurIdx}::numeric
    WHEN 'GBP' THEN ${amountCol}::numeric / $${gbpIdx}::numeric
    ELSE ${amountCol}::numeric
  END`;
}

function mapExpenseRow(
  row: ExpenseJoinRow,
  rates: ExchangeRatesSnapshot
): OperationalExpenseDto {
  const amount = Number(row.amount);
  return {
    id: row.id,
    agencyId: row.agency_id,
    category: row.category,
    amount,
    currency: row.currency,
    normalizedAmountUsd: normalizeToUsd(amount, row.currency, rates),
    expenseDate: toDateOnly(row.expense_date),
    description: row.description,
    receiptReference: row.receipt_reference,
    booking: row.booking_id
      ? { id: row.booking_id, bookingReference: row.b_ref ?? '', tourTitle: row.b_title ?? '' }
      : null,
    vehicle: row.vehicle_id
      ? { id: row.vehicle_id, name: row.v_name ?? '', registrationNumber: row.v_reg ?? '' }
      : null,
    driver: row.driver_id ? { id: row.driver_id, fullName: row.d_name ?? '' } : null,
    guide: row.guide_id ? { id: row.guide_id, fullName: row.g_name ?? '' } : null,
    recordedByName: row.recorded_by_name,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

const EXPENSE_SELECT_SQL = `
  SELECT
    e.id, e.agency_id, e.category, e.amount, e.currency, e.expense_date,
    e.description, e.receipt_reference,
    e.booking_id, b.booking_reference AS b_ref, b.tour_title AS b_title,
    e.vehicle_id, v.name AS v_name, v.registration_number AS v_reg,
    e.driver_id, d.full_name AS d_name,
    e.guide_id, g.full_name AS g_name,
    u.full_name AS recorded_by_name,
    e.created_at, e.updated_at
  FROM operational_expenses e
  LEFT JOIN bookings b ON b.id = e.booking_id AND b.agency_id = e.agency_id
  LEFT JOIN vehicles v ON v.id = e.vehicle_id AND v.agency_id = e.agency_id
  LEFT JOIN drivers d ON d.id = e.driver_id AND d.agency_id = e.agency_id
  LEFT JOIN tour_guides g ON g.id = e.guide_id AND g.agency_id = e.agency_id
  LEFT JOIN users u ON u.id = e.recorded_by
`;

// ============================================================================
// Operational Expenses CRUD (Tenant-Scoped + Before/After Audit Logging)
// ============================================================================

export async function findExpenses(
  agencyId: string,
  filters: {
    category?: string;
    startDate?: string;
    endDate?: string;
    bookingId?: string;
    vehicleId?: string;
  }
): Promise<OperationalExpenseDto[]> {
  const params: unknown[] = [agencyId];
  const where: string[] = ['e.agency_id = $1'];

  if (filters.category && filters.category !== 'ALL') {
    params.push(filters.category);
    where.push(`e.category = $${params.length}::expense_category`);
  }
  if (filters.startDate) {
    params.push(filters.startDate);
    where.push(`e.expense_date >= $${params.length}::date`);
  }
  if (filters.endDate) {
    params.push(filters.endDate);
    where.push(`e.expense_date <= $${params.length}::date`);
  }
  if (filters.bookingId) {
    params.push(filters.bookingId);
    where.push(`e.booking_id = $${params.length}::uuid`);
  }
  if (filters.vehicleId) {
    params.push(filters.vehicleId);
    where.push(`e.vehicle_id = $${params.length}::uuid`);
  }

  const [rates, res] = await Promise.all([
    getLiveExchangeRates(),
    query<ExpenseJoinRow>(
      `${EXPENSE_SELECT_SQL}
       WHERE ${where.join(' AND ')}
       ORDER BY e.expense_date DESC, e.created_at DESC
       LIMIT 250`,
      params
    ),
  ]);

  return res.rows.map((row) => mapExpenseRow(row, rates));
}

export async function findExpenseById(
  agencyId: string,
  expenseId: string
): Promise<OperationalExpenseDto | null> {
  const [rates, res] = await Promise.all([
    getLiveExchangeRates(),
    query<ExpenseJoinRow>(
      `${EXPENSE_SELECT_SQL}
       WHERE e.id = $1 AND e.agency_id = $2`,
      [expenseId, agencyId]
    ),
  ]);
  return res.rows[0] ? mapExpenseRow(res.rows[0], rates) : null;
}

export async function createExpense(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  input: CreateExpenseInput;
}): Promise<OperationalExpenseDto> {
  const { agencyId, actorUserId, ipAddress, input } = params;

  const expenseId = await withTransaction(async (client) => {
    const res = await client.query<{ id: string }>(
      `INSERT INTO operational_expenses (
         agency_id, booking_id, vehicle_id, driver_id, guide_id, recorded_by,
         category, amount, currency, expense_date, description, receipt_reference
       ) VALUES (
         $1, $2::uuid, $3::uuid, $4::uuid, $5::uuid, $6,
         $7::expense_category, $8, $9, $10::date, $11, $12
       )
       RETURNING id`,
      [
        agencyId,
        input.bookingId || null,
        input.vehicleId || null,
        input.driverId || null,
        input.guideId || null,
        actorUserId,
        input.category,
        input.amount,
        input.currency,
        input.expenseDate,
        input.description.trim(),
        input.receiptReference?.trim() || null,
      ]
    );

    const id = res.rows[0]!.id;

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'EXPENSE_CREATED', 'operational_expense', $3, $4::jsonb, $5)`,
      [
        agencyId,
        actorUserId,
        id,
        JSON.stringify({
          after: {
            category: input.category,
            amount: input.amount,
            currency: input.currency,
            expenseDate: input.expenseDate,
            vehicleId: input.vehicleId || null,
            bookingId: input.bookingId || null,
          },
        }),
        ipAddress,
      ]
    );

    return id;
  });

  const created = await findExpenseById(agencyId, expenseId);
  if (!created) throw new AppError('Expense not found after creation.', 500, 'INTERNAL_ERROR');
  return created;
}

export async function updateExpense(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  expenseId: string;
  input: UpdateExpenseInput;
}): Promise<OperationalExpenseDto> {
  const { agencyId, actorUserId, ipAddress, expenseId, input } = params;

  await withTransaction(async (client) => {
    const beforeRes = await client.query<{
      category: ExpenseCategory;
      amount: string | number;
      currency: string;
      expense_date: Date | string;
      description: string;
    }>(
      `SELECT category, amount, currency, expense_date, description
       FROM operational_expenses
       WHERE id = $1 AND agency_id = $2
       FOR UPDATE`,
      [expenseId, agencyId]
    );

    const before = beforeRes.rows[0];
    if (!before) {
      throw new AppError('Operational expense not found.', 404, 'NOT_FOUND');
    }

    const sets: string[] = [];
    const values: unknown[] = [expenseId, agencyId];

    if (input.category !== undefined) {
      values.push(input.category);
      sets.push(`category = $${values.length}::expense_category`);
    }
    if (input.amount !== undefined) {
      values.push(input.amount);
      sets.push(`amount = $${values.length}`);
    }
    if (input.currency !== undefined) {
      values.push(input.currency);
      sets.push(`currency = $${values.length}`);
    }
    if (input.expenseDate !== undefined) {
      values.push(input.expenseDate);
      sets.push(`expense_date = $${values.length}::date`);
    }
    if (input.description !== undefined) {
      values.push(input.description.trim());
      sets.push(`description = $${values.length}`);
    }
    if (input.receiptReference !== undefined) {
      values.push(input.receiptReference?.trim() || null);
      sets.push(`receipt_reference = $${values.length}`);
    }
    if (input.bookingId !== undefined) {
      values.push(input.bookingId || null);
      sets.push(`booking_id = $${values.length}::uuid`);
    }
    if (input.vehicleId !== undefined) {
      values.push(input.vehicleId || null);
      sets.push(`vehicle_id = $${values.length}::uuid`);
    }
    if (input.driverId !== undefined) {
      values.push(input.driverId || null);
      sets.push(`driver_id = $${values.length}::uuid`);
    }
    if (input.guideId !== undefined) {
      values.push(input.guideId || null);
      sets.push(`guide_id = $${values.length}::uuid`);
    }

    if (sets.length > 0) {
      await client.query(
        `UPDATE operational_expenses
         SET ${sets.join(', ')}, updated_at = NOW()
         WHERE id = $1 AND agency_id = $2`,
        values
      );
    }

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'EXPENSE_UPDATED', 'operational_expense', $3, $4::jsonb, $5)`,
      [
        agencyId,
        actorUserId,
        expenseId,
        JSON.stringify({
          before: {
            category: before.category,
            amount: Number(before.amount),
            currency: before.currency,
            expenseDate: toDateOnly(before.expense_date),
          },
          after: {
            category: input.category ?? before.category,
            amount: input.amount ?? Number(before.amount),
            currency: input.currency ?? before.currency,
            expenseDate: input.expenseDate ?? toDateOnly(before.expense_date),
          },
        }),
        ipAddress,
      ]
    );
  });

  const updated = await findExpenseById(agencyId, expenseId);
  if (!updated) throw new AppError('Operational expense not found.', 404, 'NOT_FOUND');
  return updated;
}

export async function deleteExpense(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  expenseId: string;
}): Promise<void> {
  const { agencyId, actorUserId, ipAddress, expenseId } = params;

  await withTransaction(async (client) => {
    const deleted = await client.query<{
      id: string;
      category: ExpenseCategory;
      amount: string | number;
      currency: string;
      expense_date: Date | string;
      description: string;
    }>(
      `DELETE FROM operational_expenses
       WHERE id = $1 AND agency_id = $2
       RETURNING id, category, amount, currency, expense_date, description`,
      [expenseId, agencyId]
    );

    const row = deleted.rows[0];
    if (!row) {
      throw new AppError('Operational expense not found.', 404, 'NOT_FOUND');
    }

    await client.query(
      `INSERT INTO audit_logs (agency_id, actor_user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, 'EXPENSE_DELETED', 'operational_expense', $3, $4::jsonb, $5)`,
      [
        agencyId,
        actorUserId,
        expenseId,
        JSON.stringify({
          before: {
            category: row.category,
            amount: Number(row.amount),
            currency: row.currency,
            expenseDate: toDateOnly(row.expense_date),
            description: row.description,
          },
          after: null,
        }),
        ipAddress,
      ]
    );
  });
}

// ============================================================================
// Analytics Queries (Separate CTEs, Multi-Currency Normalization, generate_series)
// ============================================================================

export async function getAnalyticsOverview(
  agencyId: string,
  utilizationWindowDays = 30
): Promise<AnalyticsOverviewDto> {
  const rates = await getLiveExchangeRates();
  const lkrRate = rates.lkrPerUsd;
  const eurRate = rates.eurPerUsd;
  const gbpRate = rates.gbpPerUsd;

  const revNormSql = sqlNormalizeUsd('agreed_amount', 'currency', 2, 3, 4);
  const expNormSql = sqlNormalizeUsd('amount', 'currency', 2, 3, 4);

  const [totalsRes, revCurrRes, expCurrRes, statusRes, utilRes] = await Promise.all([
    // 1. Separate CTEs to prevent Cartesian product between bookings & expenses
    query<{
      total_revenue_usd: string | number;
      total_expenses_usd: string | number;
      active_upcoming_trips: string | number;
      completed_trips: string | number;
      pending_inquiries: string | number;
    }>(
      `WITH valid_bookings AS (
         SELECT
           COALESCE(SUM(${revNormSql}), 0) AS total_revenue_usd,
           COUNT(*) FILTER (WHERE status IN ('CONFIRMED'::booking_status, 'IN_PROGRESS'::booking_status))::int AS active_upcoming_trips,
           COUNT(*) FILTER (WHERE status = 'COMPLETED'::booking_status)::int AS completed_trips
         FROM bookings
         WHERE agency_id = $1
           AND status IN ('CONFIRMED'::booking_status, 'IN_PROGRESS'::booking_status, 'COMPLETED'::booking_status)
       ),
       all_expenses AS (
         SELECT COALESCE(SUM(${expNormSql}), 0) AS total_expenses_usd
         FROM operational_expenses
         WHERE agency_id = $1
       ),
       open_inquiries AS (
         SELECT COUNT(*)::int AS pending_inquiries
         FROM inquiries
         WHERE agency_id = $1
           AND status IN ('PENDING'::request_status, 'REVIEWING'::request_status)
       )
       SELECT
         vb.total_revenue_usd,
         ae.total_expenses_usd,
         vb.active_upcoming_trips,
         vb.completed_trips,
         oi.pending_inquiries
       FROM valid_bookings vb, all_expenses ae, open_inquiries oi`,
      [agencyId, lkrRate, eurRate, gbpRate]
    ),

    // 2. Native currency breakdown for valid revenue
    query<{ currency: string; amount: string | number }>(
      `SELECT UPPER(currency) AS currency, COALESCE(SUM(agreed_amount), 0) AS amount
       FROM bookings
       WHERE agency_id = $1
         AND status IN ('CONFIRMED'::booking_status, 'IN_PROGRESS'::booking_status, 'COMPLETED'::booking_status)
       GROUP BY UPPER(currency)
       ORDER BY amount DESC`,
      [agencyId]
    ),

    // 3. Native currency breakdown for expenses
    query<{ currency: string; amount: string | number }>(
      `SELECT UPPER(currency) AS currency, COALESCE(SUM(amount), 0) AS amount
       FROM operational_expenses
       WHERE agency_id = $1
       GROUP BY UPPER(currency)
       ORDER BY amount DESC`,
      [agencyId]
    ),

    // 4. Booking status distribution
    query<{ status: string; count: string | number }>(
      `SELECT status::text AS status, COUNT(*)::int AS count
       FROM bookings
       WHERE agency_id = $1
       GROUP BY status
       ORDER BY count DESC`,
      [agencyId]
    ),

    // 5. Trailing 30-day Fleet Utilization %
    query<{ available_vehicles: string | number; booked_vehicle_days: string | number }>(
      `WITH period AS (
         SELECT
           (CURRENT_DATE - ($2::int - 1))::date AS p_start,
           CURRENT_DATE::date AS p_end
       ),
       fleet AS (
         SELECT COUNT(*)::int AS available_vehicles
         FROM vehicles
         WHERE agency_id = $1 AND status <> 'INACTIVE'::vehicle_status
       ),
       booked AS (
         SELECT COALESCE(
           SUM(
             LEAST(a.end_date, p.p_end) - GREATEST(a.start_date, p.p_start) + 1
           ),
           0
         )::int AS booked_vehicle_days
         FROM booking_resource_assignments a
         CROSS JOIN period p
         WHERE a.agency_id = $1
           AND a.is_active = TRUE
           AND a.vehicle_id IS NOT NULL
           AND a.start_date <= p.p_end
           AND a.end_date >= p.p_start
       )
       SELECT fleet.available_vehicles, booked.booked_vehicle_days
       FROM fleet, booked`,
      [agencyId, utilizationWindowDays]
    ),
  ]);

  const t = totalsRes.rows[0];
  const totalRevenue = round2(Number(t?.total_revenue_usd ?? 0));
  const totalExpenses = round2(Number(t?.total_expenses_usd ?? 0));
  const netProfit = round2(totalRevenue - totalExpenses);
  const profitMarginPct = totalRevenue > 0 ? round2((netProfit / totalRevenue) * 100) : 0;

  const availVehicles = Number(utilRes.rows[0]?.available_vehicles ?? 0);
  const bookedDays = Number(utilRes.rows[0]?.booked_vehicle_days ?? 0);
  const denom = availVehicles * utilizationWindowDays;
  const fleetUtilizationPct = denom > 0 ? Math.min(100, round2((bookedDays / denom) * 100)) : 0;

  const revenueByCurrency: CurrencyTotalDto[] = revCurrRes.rows.map((r) => ({
    currency: r.currency,
    amount: round2(Number(r.amount)),
  }));
  const expensesByCurrency: CurrencyTotalDto[] = expCurrRes.rows.map((r) => ({
    currency: r.currency,
    amount: round2(Number(r.amount)),
  }));

  return {
    baseCurrency: env.BASE_ANALYTICS_CURRENCY,
    exchangeRates: {
      lkrPerUsd: rates.lkrPerUsd,
      eurPerUsd: rates.eurPerUsd,
      gbpPerUsd: rates.gbpPerUsd,
      source: rates.source,
      updatedAt: rates.updatedAt,
    },
    totalRevenue,
    totalExpenses,
    netProfit,
    profitMarginPct,
    revenueByCurrency,
    expensesByCurrency,
    activeAndUpcomingTrips: Number(t?.active_upcoming_trips ?? 0),
    completedTrips: Number(t?.completed_trips ?? 0),
    pendingInquiries: Number(t?.pending_inquiries ?? 0),
    fleetUtilizationPct,
    utilizationWindowDays,
    bookingStatusBreakdown: statusRes.rows.map((r) => ({
      status: r.status,
      count: Number(r.count),
    })),
  };
}

/**
 * Gap-Free Monthly Revenue vs. Expenses Time Series using PostgreSQL generate_series()
 * and separate CTEs to prevent Cartesian duplication.
 */
export async function getMonthlyPerformance(
  agencyId: string,
  months = 6
): Promise<MonthlyPerformanceDto> {
  const safeMonths = months === 12 ? 12 : 6;
  const rates = await getLiveExchangeRates();
  const lkrRate = rates.lkrPerUsd;
  const eurRate = rates.eurPerUsd;
  const gbpRate = rates.gbpPerUsd;

  const revNormSql = sqlNormalizeUsd('agreed_amount', 'currency', 3, 4, 5);
  const expNormSql = sqlNormalizeUsd('amount', 'currency', 3, 4, 5);

  const res = await query<{
    month_key: string;
    month_label: string;
    revenue: string | number;
    expenses: string | number;
    bookings_count: string | number;
  }>(
    `WITH months AS (
       SELECT generate_series(
         DATE_TRUNC('month', CURRENT_DATE) - (($2::int - 1) * INTERVAL '1 month'),
         DATE_TRUNC('month', CURRENT_DATE),
         INTERVAL '1 month'
       )::date AS month_start
     ),
     monthly_rev AS (
       SELECT
         DATE_TRUNC('month', start_date)::date AS month_start,
         COALESCE(SUM(${revNormSql}), 0) AS revenue,
         COUNT(*)::int AS bookings_count
       FROM bookings
       WHERE agency_id = $1
         AND status IN ('CONFIRMED'::booking_status, 'IN_PROGRESS'::booking_status, 'COMPLETED'::booking_status)
       GROUP BY DATE_TRUNC('month', start_date)::date
     ),
     monthly_exp AS (
       SELECT
         DATE_TRUNC('month', expense_date)::date AS month_start,
         COALESCE(SUM(${expNormSql}), 0) AS expenses
       FROM operational_expenses
       WHERE agency_id = $1
       GROUP BY DATE_TRUNC('month', expense_date)::date
     )
     SELECT
       TO_CHAR(m.month_start, 'YYYY-MM') AS month_key,
       TO_CHAR(m.month_start, 'Mon YYYY') AS month_label,
       COALESCE(r.revenue, 0) AS revenue,
       COALESCE(e.expenses, 0) AS expenses,
       COALESCE(r.bookings_count, 0) AS bookings_count
     FROM months m
     LEFT JOIN monthly_rev r ON r.month_start = m.month_start
     LEFT JOIN monthly_exp e ON e.month_start = m.month_start
     ORDER BY m.month_start ASC`,
    [agencyId, safeMonths, lkrRate, eurRate, gbpRate]
  );

  const series: MonthlyPerformancePointDto[] = res.rows.map((r) => {
    const revenue = round2(Number(r.revenue));
    const expenses = round2(Number(r.expenses));
    return {
      monthKey: r.month_key,
      monthLabel: r.month_label,
      revenue,
      expenses,
      netProfit: round2(revenue - expenses),
      bookingsCount: Number(r.bookings_count),
    };
  });

  return {
    baseCurrency: env.BASE_ANALYTICS_CURRENCY,
    months: safeMonths,
    series,
  };
}

/**
 * Vehicle Utilization (exact SQL date overlap), Expense Category Breakdown,
 * and Per-Booking Net Profit (using separate CTEs).
 */
export async function getAnalyticsUtilization(
  agencyId: string,
  periodStart: string,
  periodEnd: string
): Promise<AnalyticsUtilizationDto> {
  const rates = await getLiveExchangeRates();
  const lkrRate = rates.lkrPerUsd;
  const eurRate = rates.eurPerUsd;
  const gbpRate = rates.gbpPerUsd;

  const expNormSql = sqlNormalizeUsd('amount', 'currency', 4, 5, 6);
  const bookingRevNormSql = sqlNormalizeUsd('b.agreed_amount', 'b.currency', 2, 3, 4);
  const bookingExpNormSql = sqlNormalizeUsd('amount', 'currency', 2, 3, 4);

  const [vehiclesRes, categoryRes, bookingProfitRes] = await Promise.all([
    // 1. Per-vehicle utilization + maintenance cross-reference
    query<{
      vehicle_id: string;
      name: string;
      registration_number: string;
      category: string;
      status: string;
      booked_days: string | number;
      period_days: string | number;
      maintenance_blocks_count: string | number;
      maintenance_expense_usd: string | number;
    }>(
      `WITH period_meta AS (
         SELECT GREATEST(1, ($3::date - $2::date + 1))::int AS period_days
       ),
       vehicle_booked AS (
         SELECT
           vehicle_id,
           COALESCE(
             SUM(LEAST(end_date, $3::date) - GREATEST(start_date, $2::date) + 1),
             0
           )::int AS booked_days
         FROM booking_resource_assignments
         WHERE agency_id = $1
           AND is_active = TRUE
           AND vehicle_id IS NOT NULL
           AND start_date <= $3::date
           AND end_date >= $2::date
         GROUP BY vehicle_id
       ),
       vehicle_maint_blocks AS (
         SELECT vehicle_id, COUNT(*)::int AS blocks_count
         FROM vehicle_maintenance_blocks
         WHERE start_date <= $3::date AND end_date >= $2::date
         GROUP BY vehicle_id
       ),
       vehicle_maint_exp AS (
         SELECT
           vehicle_id,
           COALESCE(SUM(${expNormSql}), 0) AS maint_usd
         FROM operational_expenses
         WHERE agency_id = $1
           AND vehicle_id IS NOT NULL
           AND category IN ('MAINTENANCE'::expense_category, 'REPAIR'::expense_category)
           AND expense_date BETWEEN $2::date AND $3::date
         GROUP BY vehicle_id
       )
       SELECT
         v.id AS vehicle_id,
         v.name,
         v.registration_number,
         v.category,
         v.status::text AS status,
         COALESCE(vb.booked_days, 0) AS booked_days,
         pm.period_days,
         COALESCE(mb.blocks_count, 0) AS maintenance_blocks_count,
         COALESCE(me.maint_usd, 0) AS maintenance_expense_usd
       FROM vehicles v
       CROSS JOIN period_meta pm
       LEFT JOIN vehicle_booked vb ON vb.vehicle_id = v.id
       LEFT JOIN vehicle_maint_blocks mb ON mb.vehicle_id = v.id
       LEFT JOIN vehicle_maint_exp me ON me.vehicle_id = v.id
       WHERE v.agency_id = $1
       ORDER BY booked_days DESC, v.name ASC`,
      [agencyId, periodStart, periodEnd, lkrRate, eurRate, gbpRate]
    ),

    // 2. Expense breakdown by category
    query<{
      category: ExpenseCategory;
      total_amount_usd: string | number;
      entries_count: string | number;
    }>(
      `SELECT
         category,
         COALESCE(SUM(${sqlNormalizeUsd('amount', 'currency', 2, 3, 4)}), 0) AS total_amount_usd,
         COUNT(*)::int AS entries_count
       FROM operational_expenses
       WHERE agency_id = $1
       GROUP BY category
       ORDER BY total_amount_usd DESC`,
      [agencyId, lkrRate, eurRate, gbpRate]
    ),

    // 3. Per-booking net profit (separate expense CTE -> zero Cartesian product)
    query<{
      booking_id: string;
      booking_reference: string;
      tour_title: string;
      status: string;
      start_date: Date | string;
      revenue_usd: string | number;
      expenses_usd: string | number;
    }>(
      `WITH booking_exp AS (
         SELECT
           booking_id,
           COALESCE(SUM(${bookingExpNormSql}), 0) AS expenses_usd
         FROM operational_expenses
         WHERE agency_id = $1 AND booking_id IS NOT NULL
         GROUP BY booking_id
       )
       SELECT
         b.id AS booking_id,
         b.booking_reference,
         b.tour_title,
         b.status::text AS status,
         b.start_date,
         ${bookingRevNormSql} AS revenue_usd,
         COALESCE(be.expenses_usd, 0) AS expenses_usd
       FROM bookings b
       LEFT JOIN booking_exp be ON be.booking_id = b.id
       WHERE b.agency_id = $1
         AND b.status IN ('CONFIRMED'::booking_status, 'IN_PROGRESS'::booking_status, 'COMPLETED'::booking_status)
       ORDER BY b.start_date DESC
       LIMIT 15`,
      [agencyId, lkrRate, eurRate, gbpRate]
    ),
  ]);

  const periodDays = Number(vehiclesRes.rows[0]?.period_days ?? 30);
  const activeVehicles = vehiclesRes.rows.filter((v) => v.status !== 'INACTIVE');
  const totalAvailableVehicles = activeVehicles.length;
  const totalBookedVehicleDays = activeVehicles.reduce((sum, v) => sum + Number(v.booked_days), 0);
  const overallDenom = totalAvailableVehicles * periodDays;
  const overallUtilizationPct =
    overallDenom > 0 ? Math.min(100, round2((totalBookedVehicleDays / overallDenom) * 100)) : 0;

  const vehicles: VehicleUtilizationItemDto[] = vehiclesRes.rows.map((v) => {
    const booked = Number(v.booked_days);
    const pct = periodDays > 0 ? Math.min(100, round2((booked / periodDays) * 100)) : 0;
    return {
      vehicleId: v.vehicle_id,
      name: v.name,
      registrationNumber: v.registration_number,
      category: v.category,
      status: v.status,
      bookedDays: booked,
      periodDays,
      utilizationPct: pct,
      maintenanceBlocksCount: Number(v.maintenance_blocks_count),
      maintenanceExpenseUsd: round2(Number(v.maintenance_expense_usd)),
    };
  });

  const totalCatExpense = categoryRes.rows.reduce((s, r) => s + Number(r.total_amount_usd), 0);
  const expenseByCategory: ExpenseCategoryBreakdownDto[] = categoryRes.rows.map((r) => {
    const amt = round2(Number(r.total_amount_usd));
    return {
      category: r.category,
      totalAmountUsd: amt,
      entriesCount: Number(r.entries_count),
      sharePct: totalCatExpense > 0 ? round2((amt / totalCatExpense) * 100) : 0,
    };
  });

  const topBookingsProfit: BookingProfitItemDto[] = bookingProfitRes.rows.map((b) => {
    const rev = round2(Number(b.revenue_usd));
    const exp = round2(Number(b.expenses_usd));
    return {
      bookingId: b.booking_id,
      bookingReference: b.booking_reference,
      tourTitle: b.tour_title,
      status: b.status,
      startDate: toDateOnly(b.start_date),
      revenueUsd: rev,
      expensesUsd: exp,
      netProfitUsd: round2(rev - exp),
    };
  });

  return {
    baseCurrency: env.BASE_ANALYTICS_CURRENCY,
    periodStart,
    periodEnd,
    periodDays,
    overallUtilizationPct,
    totalAvailableVehicles,
    totalBookedVehicleDays,
    vehicles,
    expenseByCategory,
    topBookingsProfit,
  };
}
